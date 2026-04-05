import { FACULTIES, DEGREE_LEVELS, YEAR_ROLES, CAMPUS_ROLES } from '../data/faculties.js';
import {
  buildDegreeEmbed, buildDegreeSelect,
  buildFacultyEmbed, buildFacultySelect, buildFacultyBackButton,
  buildDepartmentEmbed, buildDepartmentSelect, buildDepartmentBackButton,
  buildYearCampusEmbed, buildYearSelect, buildCampusButtons,
  buildConfirmEmbed, buildConfirmButtons,
  buildSuccessEmbed, buildLogEmbed,
} from '../utils/embeds.js';

// ===================================================
// Constants
// ===================================================
const BU_GOLD = 0xD4A843;

const PREFIXES = {
  degree: 'BU | ',
  faculty: 'Faculty | ',
  department: 'Dept | ',
  year: 'Year | ',
  campus: 'Campus | ',
};

// Session timeout: 10 minutes
const SESSION_TIMEOUT = 10 * 60 * 1000;

// ===================================================
// User Session Store
// ===================================================
const sessions = new Map();

function getSession(userId) {
  const s = sessions.get(userId);
  if (s && Date.now() - s.updatedAt > SESSION_TIMEOUT) {
    sessions.delete(userId);
    return null;
  }
  return s || null;
}

function setSession(userId, data) {
  const existing = sessions.get(userId) || {};
  sessions.set(userId, { ...existing, ...data, updatedAt: Date.now() });
  return sessions.get(userId);
}

function clearSession(userId) {
  sessions.delete(userId);
}

// ===================================================
// Helpers
// ===================================================

async function findOrCreateRole(guild, name, color = null) {
  let role = guild.roles.cache.find(r => r.name === name);
  if (!role) {
    role = await guild.roles.create({
      name,
      color: color || undefined,
      reason: 'BU Role Bot — Auto created',
    });
  }
  return role;
}

async function removeRolesInCategory(member, categoryPrefix) {
  const rolesToRemove = member.roles.cache.filter(r => r.name.startsWith(categoryPrefix));
  for (const [, role] of rolesToRemove) {
    await member.roles.remove(role).catch(() => {});
  }
}

async function sendLog(guild, logChannelId, embed) {
  if (!logChannelId) return;
  const channel = guild.channels.cache.get(logChannelId);
  if (channel) {
    await channel.send({ embeds: [embed] }).catch(() => {});
  }
}

// ===================================================
// Apply All Roles from Session
// ===================================================
async function applyRoles(member, guild, session) {
  // Remove all old BU roles
  for (const prefix of Object.values(PREFIXES)) {
    await removeRolesInCategory(member, prefix);
  }

  // Degree
  const degreeLabel = session.degree === 'alumni' ? 'ศิษย์เก่า' :
    DEGREE_LEVELS.find(d => d.id === session.degree)?.name || '';
  if (degreeLabel) {
    const role = await findOrCreateRole(guild, `${PREFIXES.degree}${degreeLabel}`, 0x3498DB);
    await member.roles.add(role);
  }

  // Faculty
  if (session.faculty) {
    const faculty = FACULTIES.find(f => f.id === session.faculty);
    if (faculty) {
      const roleName = `${PREFIXES.faculty}${faculty.name}`;
      const trimmed = roleName.length > 100 ? roleName.substring(0, 100) : roleName;
      const role = await findOrCreateRole(guild, trimmed, faculty.color);
      await member.roles.add(role);
    }
  }

  // Department
  if (session.faculty && session.department) {
    const faculty = FACULTIES.find(f => f.id === session.faculty);
    const dept = faculty?.departments.find(d => d.id === session.department);
    if (dept) {
      const roleName = `${PREFIXES.department}${dept.name}`;
      const trimmed = roleName.length > 100 ? roleName.substring(0, 100) : roleName;
      const role = await findOrCreateRole(guild, trimmed, faculty.color);
      await member.roles.add(role);
    }
  }

  // Year
  if (session.year) {
    const year = YEAR_ROLES.find(y => y.id === session.year);
    if (year) {
      const role = await findOrCreateRole(guild, `${PREFIXES.year}${year.name}`, BU_GOLD);
      await member.roles.add(role);
    }
  }

  // Campus
  if (session.campus && session.campus !== 'skip') {
    const campus = CAMPUS_ROLES.find(c => c.id === session.campus);
    if (campus) {
      const role = await findOrCreateRole(guild, `${PREFIXES.campus}${campus.name}`, 0x1ABC9C);
      await member.roles.add(role);
    }
  }
}

// ===================================================
// Main Interaction Handler
// ===================================================
export async function handleInteraction(interaction, logChannelId = null) {

  // ---- Start Button ----
  if (interaction.isButton() && interaction.customId === 'start_role_setup') {
    clearSession(interaction.user.id);
    await interaction.reply({
      embeds: [buildDegreeEmbed()],
      components: [buildDegreeSelect()],
      flags: 64,
    });
    return;
  }

  // ---- Reset All Roles ----
  if (interaction.isButton() && interaction.customId === 'reset_roles') {
    const member = interaction.member;
    for (const prefix of Object.values(PREFIXES)) {
      await removeRolesInCategory(member, prefix);
    }
    clearSession(interaction.user.id);

    await interaction.reply({
      content: 'ยศทั้งหมดถูกรีเซ็ตเรียบร้อยแล้ว กดปุ่ม "เริ่มเลือกยศ" เพื่อเลือกใหม่',
      flags: 64,
    });
    return;
  }

  // ---- Step 1: Degree Selection ----
  if (interaction.isStringSelectMenu() && interaction.customId === 'select_degree') {
    const value = interaction.values[0];
    setSession(interaction.user.id, { degree: value });

    await interaction.update({
      embeds: [buildFacultyEmbed(value)],
      components: [buildFacultySelect(value), buildFacultyBackButton()],
    });
    return;
  }

  // ---- Back to Degree ----
  if (interaction.isButton() && interaction.customId === 'back_to_degree') {
    await interaction.update({
      embeds: [buildDegreeEmbed()],
      components: [buildDegreeSelect()],
    });
    return;
  }

  // ---- Step 2: Faculty Selection ----
  if (interaction.isStringSelectMenu() && interaction.customId === 'select_faculty') {
    const facultyId = interaction.values[0];
    const session = getSession(interaction.user.id);
    setSession(interaction.user.id, { faculty: facultyId });

    const degreeFilter = session?.degree || null;
    const deptEmbed = buildDepartmentEmbed(facultyId, degreeFilter);
    const deptSelect = buildDepartmentSelect(facultyId, degreeFilter);

    if (deptEmbed && deptSelect) {
      await interaction.update({
        embeds: [deptEmbed],
        components: [deptSelect, buildDepartmentBackButton()],
      });
    }
    return;
  }

  // ---- Back to Faculty ----
  if (interaction.isButton() && interaction.customId === 'back_to_faculty') {
    const session = getSession(interaction.user.id);
    const degreeFilter = session?.degree || null;

    await interaction.update({
      embeds: [buildFacultyEmbed(degreeFilter)],
      components: [buildFacultySelect(degreeFilter), buildFacultyBackButton()],
    });
    return;
  }

  // ---- Step 3: Department Selection ----
  if (interaction.isStringSelectMenu() && interaction.customId.startsWith('select_dept_')) {
    const deptId = interaction.values[0];
    setSession(interaction.user.id, { department: deptId });

    await interaction.update({
      embeds: [buildYearCampusEmbed()],
      components: [buildYearSelect(), buildCampusButtons()],
    });
    return;
  }

  // ---- Back to Department ----
  if (interaction.isButton() && interaction.customId === 'back_to_department') {
    const session = getSession(interaction.user.id);
    if (!session?.faculty) return;

    const degreeFilter = session?.degree || null;
    const deptEmbed = buildDepartmentEmbed(session.faculty, degreeFilter);
    const deptSelect = buildDepartmentSelect(session.faculty, degreeFilter);

    if (deptEmbed && deptSelect) {
      await interaction.update({
        embeds: [deptEmbed],
        components: [deptSelect, buildDepartmentBackButton()],
      });
    }
    return;
  }

  // ---- Step 4: Year Selection ----
  if (interaction.isStringSelectMenu() && interaction.customId === 'select_year') {
    const yearId = interaction.values[0];
    setSession(interaction.user.id, { year: yearId });

    // Stay on same page so user can also pick campus
    await interaction.update({
      embeds: [buildYearCampusEmbed()],
      components: [buildYearSelect(), buildCampusButtons()],
    });
    return;
  }

  // ---- Step 4: Campus Selection -> Confirm ----
  if (interaction.isButton() && interaction.customId.startsWith('campus_')) {
    const campusId = interaction.customId.replace('campus_', '');
    const session = getSession(interaction.user.id);

    // Make sure year is selected
    if (!session?.year) {
      await interaction.reply({
        content: 'กรุณาเลือกชั้นปีก่อนกดเลือกวิทยาเขต',
        flags: 64,
      });
      return;
    }

    setSession(interaction.user.id, { campus: campusId });
    const updatedSession = getSession(interaction.user.id);

    // Show confirmation
    await interaction.update({
      embeds: [buildConfirmEmbed(updatedSession)],
      components: [buildConfirmButtons()],
    });
    return;
  }

  // ---- Back to Year/Campus ----
  if (interaction.isButton() && interaction.customId === 'back_to_yearcampus') {
    await interaction.update({
      embeds: [buildYearCampusEmbed()],
      components: [buildYearSelect(), buildCampusButtons()],
    });
    return;
  }

  // ---- Confirm Roles ----
  if (interaction.isButton() && interaction.customId === 'confirm_roles') {
    const session = getSession(interaction.user.id);
    if (!session) {
      await interaction.update({
        content: 'หมดเวลา กรุณากดปุ่ม "เริ่มเลือกยศ" ใหม่',
        embeds: [],
        components: [],
      });
      return;
    }

    const member = interaction.member;
    const guild = interaction.guild;

    await applyRoles(member, guild, session);

    // Log
    const faculty = FACULTIES.find(f => f.id === session.faculty);
    const dept = faculty?.departments.find(d => d.id === session.department);
    const year = YEAR_ROLES.find(y => y.id === session.year);
    const logEmbed = buildLogEmbed(member, 'roles', [
      `คณะ: \`${faculty?.name || '-'}\``,
      `สาขา: \`${dept?.name || '-'}\``,
      `ชั้นปี: \`${year?.name || '-'}\``,
    ].join('\n'));
    await sendLog(guild, logChannelId, logEmbed);

    // Show success
    await interaction.update({
      embeds: [buildSuccessEmbed(session)],
      components: [],
    });

    // Send welcome DM
    try {
      await member.send({
        content: [
          `**ยินดีต้อนรับสู่ Bangkok University Discord**`,
          ``,
          `ยศของคุณถูกตั้งค่าเรียบร้อยแล้ว`,
          `คณะ: ${faculty?.name || '-'}`,
          `สาขา: ${dept?.name || '-'}`,
          ``,
          `หากต้องการเปลี่ยนยศ สามารถกดปุ่ม "เริ่มเลือกยศ" ได้ตลอดเวลา`,
        ].join('\n'),
      });
    } catch {
      // DM might be blocked, ignore
    }

    clearSession(interaction.user.id);
    return;
  }

  // ---- Cancel ----
  if (interaction.isButton() && interaction.customId === 'cancel_roles') {
    clearSession(interaction.user.id);
    await interaction.update({
      content: 'ยกเลิกแล้ว กดปุ่ม "เริ่มเลือกยศ" เพื่อเริ่มใหม่',
      embeds: [],
      components: [],
    });
    return;
  }
}
