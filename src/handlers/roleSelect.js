import { FACULTIES, DEGREE_LEVELS, YEAR_ROLES } from '../data/faculties.js';
import {
  buildDegreeEmbed, buildDegreeSelect,
  buildFacultyEmbed, buildFacultySelect, buildFacultyBackButton,
  buildDepartmentEmbed, buildDepartmentSelect, buildDepartmentBackButton,
  buildYearEmbed, buildYearSelect, buildYearButtons,
  buildConfirmEmbed, buildConfirmButtons,
  buildSuccessEmbed, buildLogEmbed,
  buildFriendsListEmbed, buildFriendsPagination,
  buildFriendsPickFacultyEmbed, buildFriendsPickFacultySelect,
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
};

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
      ...(color ? { color } : {}),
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
// Friends Helper
// ===================================================
function getFriendsPage(facultyRole, userId, page) {
  const perPage = 10;
  const facultyName = facultyRole.name.replace(PREFIXES.faculty, '');
  const friends = facultyRole.members.filter(m =>
    !m.user.bot && m.id !== userId
  );
  const total = friends.size;
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const safePage = Math.max(0, Math.min(page, totalPages - 1));
  const friendsArray = [...friends.values()];
  const pageMembers = friendsArray.slice(safePage * perPage, (safePage + 1) * perPage);

  return { facultyName, pageMembers, total, totalPages, safePage };
}

// ===================================================
// Apply All Roles from Session
// ===================================================
async function applyRoles(member, guild, session) {
  const errors = [];

  // Remove old roles first
  for (const prefix of Object.values(PREFIXES)) {
    try {
      await removeRolesInCategory(member, prefix);
    } catch (err) {
      errors.push(`ลบยศเก่า (${prefix}): ${err.message}`);
    }
  }

  // Degree
  const degreeLabel = session.degree === 'alumni' ? 'ศิษย์เก่า' :
    DEGREE_LEVELS.find(d => d.id === session.degree)?.name || '';
  if (degreeLabel) {
    try {
      const role = await findOrCreateRole(guild, `${PREFIXES.degree}${degreeLabel}`, 0x3498DB);
      await member.roles.add(role);
    } catch (err) {
      errors.push(`ยศระดับ: ${err.message}`);
    }
  }

  // Faculty
  if (session.faculty) {
    const faculty = FACULTIES.find(f => f.id === session.faculty);
    if (faculty) {
      try {
        const roleName = `${PREFIXES.faculty}${faculty.name}`;
        const trimmed = roleName.length > 100 ? roleName.substring(0, 100) : roleName;
        const role = await findOrCreateRole(guild, trimmed, faculty.color);
        await member.roles.add(role);
      } catch (err) {
        errors.push(`ยศคณะ: ${err.message}`);
      }
    }
  }

  // Department
  if (session.faculty && session.department) {
    const faculty = FACULTIES.find(f => f.id === session.faculty);
    const dept = faculty?.departments.find(d => d.id === session.department);
    if (dept) {
      try {
        const roleName = `${PREFIXES.department}${dept.name}`;
        const trimmed = roleName.length > 100 ? roleName.substring(0, 100) : roleName;
        const role = await findOrCreateRole(guild, trimmed, faculty.color);
        await member.roles.add(role);
      } catch (err) {
        errors.push(`ยศสาขา: ${err.message}`);
      }
    }
  }

  // Year
  if (session.year) {
    const year = YEAR_ROLES.find(y => y.id === session.year);
    if (year) {
      try {
        const role = await findOrCreateRole(guild, `${PREFIXES.year}${year.name}`, BU_GOLD);
        await member.roles.add(role);
      } catch (err) {
        errors.push(`ยศชั้นปี: ${err.message}`);
      }
    }
  }

  return errors;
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
    await interaction.deferReply({ flags: 64 });

    const member = interaction.member;
    for (const prefix of Object.values(PREFIXES)) {
      try {
        await removeRolesInCategory(member, prefix);
      } catch {
        // continue removing other categories
      }
    }
    clearSession(interaction.user.id);

    await interaction.editReply({
      content: 'ยศทั้งหมดถูกรีเซ็ตเรียบร้อยแล้ว กดปุ่ม "เริ่มเลือกยศ" เพื่อเลือกใหม่',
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
    const session = getSession(interaction.user.id);
    if (!session) {
      await interaction.update({
        content: 'หมดเวลา กรุณากดปุ่ม "เริ่มเลือกยศ" ใหม่',
        embeds: [],
        components: [],
      });
      return;
    }

    const facultyId = interaction.values[0];
    setSession(interaction.user.id, { faculty: facultyId });

    const degreeFilter = session.degree || null;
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
    if (!session) {
      await interaction.update({
        content: 'หมดเวลา กรุณากดปุ่ม "เริ่มเลือกยศ" ใหม่',
        embeds: [],
        components: [],
      });
      return;
    }

    const degreeFilter = session.degree || null;
    await interaction.update({
      embeds: [buildFacultyEmbed(degreeFilter)],
      components: [buildFacultySelect(degreeFilter), buildFacultyBackButton()],
    });
    return;
  }

  // ---- Step 3: Department Selection ----
  if (interaction.isStringSelectMenu() && interaction.customId.startsWith('select_dept_')) {
    const session = getSession(interaction.user.id);
    if (!session) {
      await interaction.update({
        content: 'หมดเวลา กรุณากดปุ่ม "เริ่มเลือกยศ" ใหม่',
        embeds: [],
        components: [],
      });
      return;
    }

    const deptId = interaction.values[0];
    setSession(interaction.user.id, { department: deptId });

    await interaction.update({
      embeds: [buildYearEmbed()],
      components: [buildYearSelect(), buildYearButtons()],
    });
    return;
  }

  // ---- Back to Department ----
  if (interaction.isButton() && interaction.customId === 'back_to_department') {
    const session = getSession(interaction.user.id);
    if (!session?.faculty) {
      await interaction.update({
        content: 'หมดเวลา กรุณากดปุ่ม "เริ่มเลือกยศ" ใหม่',
        embeds: [],
        components: [],
      });
      return;
    }

    const degreeFilter = session.degree || null;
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
    const session = getSession(interaction.user.id);
    if (!session) {
      await interaction.update({
        content: 'หมดเวลา กรุณากดปุ่ม "เริ่มเลือกยศ" ใหม่',
        embeds: [],
        components: [],
      });
      return;
    }

    const yearId = interaction.values[0];
    setSession(interaction.user.id, { year: yearId });

    await interaction.update({
      embeds: [buildYearEmbed()],
      components: [buildYearSelect(), buildYearButtons()],
    });
    return;
  }

  // ---- Year Next -> Confirm ----
  if (interaction.isButton() && interaction.customId === 'year_next') {
    const session = getSession(interaction.user.id);

    if (!session) {
      await interaction.update({
        content: 'หมดเวลา กรุณากดปุ่ม "เริ่มเลือกยศ" ใหม่',
        embeds: [],
        components: [],
      });
      return;
    }

    if (!session.year) {
      await interaction.reply({
        content: 'กรุณาเลือกชั้นปีก่อนกดถัดไป',
        flags: 64,
      });
      return;
    }

    await interaction.update({
      embeds: [buildConfirmEmbed(session)],
      components: [buildConfirmButtons()],
    });
    return;
  }

  // ---- Back to Year ----
  if (interaction.isButton() && interaction.customId === 'back_to_year') {
    await interaction.update({
      embeds: [buildYearEmbed()],
      components: [buildYearSelect(), buildYearButtons()],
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

    // Defer immediately to prevent 3-second timeout
    await interaction.deferUpdate();

    const member = interaction.member;
    const guild = interaction.guild;

    const errors = await applyRoles(member, guild, session);

    // Log
    const faculty = FACULTIES.find(f => f.id === session.faculty);
    const dept = faculty?.departments.find(d => d.id === session.department);
    const year = YEAR_ROLES.find(y => y.id === session.year);
    const logEmbed = buildLogEmbed(member, 'roles', [
      `คณะ: \`${faculty?.name || '-'}\``,
      `สาขา: \`${dept?.name || '-'}\``,
      `ชั้นปี: \`${year?.name || '-'}\``,
      ...(errors.length > 0 ? [`⚠️ Errors: ${errors.join(', ')}`] : []),
    ].join('\n'));
    await sendLog(guild, logChannelId, logEmbed);

    // Show success or partial success
    if (errors.length > 0) {
      await interaction.editReply({
        content: `⚠️ ตั้งค่ายศสำเร็จบางส่วน มีข้อผิดพลาด ${errors.length} รายการ กรุณาลองใหม่อีกครั้ง`,
        embeds: [],
        components: [],
      });
    } else {
      await interaction.editReply({
        embeds: [buildSuccessEmbed(session)],
        components: [],
      });
    }

    // Welcome DM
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
      // DM blocked
    }

    clearSession(interaction.user.id);
    return;
  }

  // ---- Find Friends ----
  if (interaction.isButton() && interaction.customId === 'find_friends') {
    const member = interaction.member;
    const facultyRoles = member.roles.cache.filter(r => r.name.startsWith(PREFIXES.faculty));

    if (facultyRoles.size === 0) {
      await interaction.reply({
        content: 'คุณยัง��ม่มียศคณะ กรุณ��เลือกคณะก่อนที่ห้องเลือกยศ',
        flags: 64,
      });
      return;
    }

    // If multiple faculties, show selection menu
    if (facultyRoles.size > 1) {
      await interaction.reply({
        embeds: [buildFriendsPickFacultyEmbed()],
        components: [buildFriendsPickFacultySelect(facultyRoles)],
        flags: 64,
      });
      return;
    }

    // Single faculty — show friends directly
    await interaction.deferReply({ flags: 64 });
    const facultyRole = facultyRoles.first();
    const friendsResult = getFriendsPage(facultyRole, member.id, 0);

    await interaction.editReply({
      embeds: [buildFriendsListEmbed(friendsResult.facultyName, friendsResult.pageMembers, 0, friendsResult.totalPages, friendsResult.total)],
      components: friendsResult.totalPages > 1
        ? [buildFriendsPagination(0, friendsResult.totalPages, facultyRole.id)]
        : [],
    });
    return;
  }

  // ---- Friends Faculty Pick (multi-faculty users) ----
  if (interaction.isStringSelectMenu() && interaction.customId === 'friends_pick_faculty') {
    await interaction.deferUpdate();

    const roleId = interaction.values[0];
    const guild = interaction.guild;
    const member = interaction.member;
    const facultyRole = guild.roles.cache.get(roleId);

    if (!facultyRole) {
      await interaction.editReply({
        content: 'ไม่พบยศคณะนี้ กรุณาลองใหม่',
        embeds: [],
        components: [],
      });
      return;
    }

    const friendsResult = getFriendsPage(facultyRole, member.id, 0);

    await interaction.editReply({
      embeds: [buildFriendsListEmbed(friendsResult.facultyName, friendsResult.pageMembers, 0, friendsResult.totalPages, friendsResult.total)],
      components: friendsResult.totalPages > 1
        ? [buildFriendsPagination(0, friendsResult.totalPages, facultyRole.id)]
        : [],
    });
    return;
  }

  // ---- Friends Pagination ----
  if (interaction.isButton() && (interaction.customId.startsWith('friends_prev_') || interaction.customId.startsWith('friends_next_'))) {
    await interaction.deferUpdate();

    const member = interaction.member;
    const guild = interaction.guild;

    // customId format: friends_prev_{page}_{roleId} or friends_next_{page}_{roleId}
    const parts = interaction.customId.split('_');
    const isPrev = parts[1] === 'prev';
    const currentPage = parseInt(parts[2], 10);
    const roleId = parts[3] || null;
    const page = isPrev ? currentPage - 1 : currentPage + 1;

    // Find the faculty role by ID or fallback to first faculty role
    const facultyRole = roleId
      ? guild.roles.cache.get(roleId)
      : member.roles.cache.find(r => r.name.startsWith(PREFIXES.faculty));

    if (!facultyRole) {
      await interaction.editReply({
        content: 'คุณยังไม่มียศคณะ กรุณาเลือกคณะก่อน',
        embeds: [],
        components: [],
      });
      return;
    }

    const friendsResult = getFriendsPage(facultyRole, member.id, page);

    await interaction.editReply({
      embeds: [buildFriendsListEmbed(friendsResult.facultyName, friendsResult.pageMembers, friendsResult.safePage, friendsResult.totalPages, friendsResult.total)],
      components: friendsResult.totalPages > 1
        ? [buildFriendsPagination(friendsResult.safePage, friendsResult.totalPages, facultyRole.id)]
        : [],
    });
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
