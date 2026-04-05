import { EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import { FACULTIES, DEGREE_LEVELS, YEAR_ROLES } from '../data/faculties.js';
import { getUserIG } from '../data/userStore.js';

// ===================================================
// BU Brand Theme — Clean, Premium, No Emoji
// ===================================================
const BU_ORANGE = 0xFF6B00;
const BU_ACCENT = 0xE94560;
const BU_GOLD = 0xD4A843;
const BU_SUCCESS = 0x00B87C;
const BU_INFO = 0x3498DB;

const LINE = '━━━━━━━━━━━━━━━━━━━━━━━━━━━━';
const DOT = '  ·  ';

const BU_LOGO = 'https://contents.bu.ac.th/contents/images/downloads/0d52a6a5-d0f5-499f-b1db-55d3ca0e2d3d.webp';

// ===================================================
// Progress Bar Helper
// ===================================================
function progressBar(current, total) {
  const filled = current;
  const empty = total - current;
  const bar = '█'.repeat(filled * 2) + '░'.repeat(empty * 2);
  return `\`[${bar}]\` ${current}/${total}`;
}

function stepHeader(current, total, title) {
  return `${progressBar(current, total)}\n\n**${title}**`;
}

// ===================================================
// Verify Panel — ห้องรับยศเข้า
// ===================================================
export function buildVerifyEmbed(facultyChannelId) {
  return new EmbedBuilder()
    .setColor(BU_ORANGE)
    .setAuthor({ name: 'BANGKOK UNIVERSITY', iconURL: BU_LOGO })
    .setTitle('ยืนยันตัวตนเพื่อเข้าใช้งาน')
    .setThumbnail(BU_LOGO)
    .setDescription(
      `> *ออกแบบอนาคต ด้วย passion ของตัวคุณเอง*\n` +
      `> มหาวิทยาลัยกรุงเทพ — มหาวิทยาลัยสร้างสรรค์\n\n` +
      `${LINE}\n\n` +
      `กดปุ่มด้านล่างเพื่อรับยศและเข้าถึง Server\n\n` +
      `หลังจากรับยศแล้ว ไปเลือกคณะและสาขาของคุณได้ที่\n` +
      `<#${facultyChannelId}>\n\n` +
      `${LINE}`
    )
    .setFooter({ text: 'Bangkok University · Verification', iconURL: BU_LOGO })
    .setTimestamp();
}

export function buildVerifyButton() {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('verify_accept')
      .setLabel('รับยศเข้าใช้งาน')
      .setStyle(ButtonStyle.Success),
  );
}

// ===================================================
// Welcome Panel — ห้องเลือกคณะ/สาขา
// ===================================================
export function buildWelcomeEmbed() {
  return new EmbedBuilder()
    .setColor(BU_ORANGE)
    .setAuthor({ name: 'BANGKOK UNIVERSITY', iconURL: BU_LOGO })
    .setTitle('Role Assignment System')
    .setThumbnail(BU_LOGO)
    .setDescription(
      `> *ออกแบบอนาคต ด้วย passion ของตัวคุณเอง*\n` +
      `> มหาวิทยาลัยกรุงเทพ — มหาวิทยาลัยสร้างสรรค์\n\n` +
      `${LINE}\n\n` +
      `กดปุ่มด้านล่างเพื่อเริ่มเลือกยศของคุณ\n\n` +
      `\`STEP 1\`  ระดับการศึกษา\n` +
      `\`STEP 2\`  คณะ\n` +
      `\`STEP 3\`  สาขาวิชา\n` +
      `\`STEP 4\`  ชั้นปี & วิทยาเขต\n\n` +
      `${LINE}`
    )
    .setFooter({ text: 'Bangkok University · Role Assignment', iconURL: BU_LOGO })
    .setTimestamp();
}

export function buildStartButton() {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('start_role_setup')
      .setLabel('เริ่มเลือกยศ')
      .setStyle(ButtonStyle.Success),
    new ButtonBuilder()
      .setCustomId('reset_roles')
      .setLabel('รีเซ็ตยศทั้งหมด')
      .setStyle(ButtonStyle.Danger),
  );
}

// ===================================================
// Step 1: Degree Level
// ===================================================
export function buildDegreeEmbed() {
  return new EmbedBuilder()
    .setColor(BU_INFO)
    .setAuthor({ name: 'BANGKOK UNIVERSITY', iconURL: BU_LOGO })
    .setTitle('เลือกระดับการศึกษา')
    .setDescription(
      stepHeader(1, 4, 'ระดับการศึกษา') + '\n\n' +
      `${LINE}\n\n` +
      DEGREE_LEVELS.map(d => `**${d.name}**`).join(DOT) +
      `${DOT}**ศิษย์เก่า**` +
      `\n\n${LINE}`
    )
    .setFooter({ text: 'เลือกจากเมนูด้านล่าง' });
}

export function buildDegreeSelect() {
  const menu = new StringSelectMenuBuilder()
    .setCustomId('select_degree')
    .setPlaceholder('เลือกระดับการศึกษา')
    .addOptions([
      ...DEGREE_LEVELS.map(d => ({
        label: d.name,
        value: d.id,
      })),
      { label: 'ศิษย์เก่า', value: 'alumni' },
    ]);
  return new ActionRowBuilder().addComponents(menu);
}

// ===================================================
// Step 2: Faculty (Filtered by degree)
// ===================================================
export function buildFacultyEmbed(degreeFilter = null) {
  const filtered = filterFacultiesByDegree(degreeFilter);

  return new EmbedBuilder()
    .setColor(BU_ACCENT)
    .setAuthor({ name: 'BANGKOK UNIVERSITY', iconURL: BU_LOGO })
    .setTitle('เลือกคณะ')
    .setDescription(
      stepHeader(2, 4, 'คณะ / หลักสูตร') + '\n\n' +
      `${LINE}\n\n` +
      filtered.map(f =>
        `**${f.name}**\n\`${f.nameEN}\``
      ).join('\n\n') +
      `\n\n${LINE}`
    )
    .setFooter({ text: `ทั้งหมด ${filtered.length} คณะ / หลักสูตร` });
}

export function buildFacultySelect(degreeFilter = null) {
  const filtered = filterFacultiesByDegree(degreeFilter);

  const menu = new StringSelectMenuBuilder()
    .setCustomId('select_faculty')
    .setPlaceholder('เลือกคณะของคุณ')
    .addOptions(
      filtered.map(f => ({
        label: f.name.length > 100 ? f.name.substring(0, 97) + '...' : f.name,
        description: f.nameEN.length > 100 ? f.nameEN.substring(0, 97) + '...' : f.nameEN,
        value: f.id,
      }))
    );

  const menuRow = new ActionRowBuilder().addComponents(menu);
  return menuRow;
}

function filterFacultiesByDegree(degreeFilter) {
  if (!degreeFilter) return FACULTIES;

  const degreeMap = {
    bachelor: 'ป.ตรี',
    master: 'ป.โท',
    doctorate: 'ป.เอก',
    alumni: null,
  };

  const target = degreeMap[degreeFilter];
  if (!target) return FACULTIES; // alumni sees all

  return FACULTIES.filter(f =>
    f.departments.some(d => d.degree === target)
  );
}

export function buildFacultyBackButton() {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('back_to_degree')
      .setLabel('< ย้อนกลับ')
      .setStyle(ButtonStyle.Secondary),
  );
}

// ===================================================
// Step 3: Department (Filtered by degree)
// ===================================================
export function buildDepartmentEmbed(facultyId, degreeFilter = null) {
  const faculty = FACULTIES.find(f => f.id === facultyId);
  if (!faculty) return null;

  const depts = filterDepartments(faculty, degreeFilter);

  return new EmbedBuilder()
    .setColor(faculty.color)
    .setAuthor({ name: 'BANGKOK UNIVERSITY', iconURL: BU_LOGO })
    .setTitle(faculty.name)
    .setDescription(
      stepHeader(3, 4, 'สาขาวิชา') + '\n\n' +
      `\`${faculty.nameEN}\`\n\n` +
      `${LINE}\n\n` +
      depts.map(d => {
        const tag = d.degree === 'ป.ตรี' ? 'B' : d.degree === 'ป.โท' ? 'M' : 'D';
        return `\`${tag}\`  ${d.name}`;
      }).join('\n') +
      `\n\n${LINE}\n` +
      `\`B\` ปริญญาตรี${DOT}\`M\` ปริญญาโท${DOT}\`D\` ปริญญาเอก`
    )
    .setFooter({ text: 'เลือกจากเมนูด้านล่าง' });
}

export function buildDepartmentSelect(facultyId, degreeFilter = null) {
  const faculty = FACULTIES.find(f => f.id === facultyId);
  if (!faculty) return null;

  const depts = filterDepartments(faculty, degreeFilter).slice(0, 25);

  const menu = new StringSelectMenuBuilder()
    .setCustomId(`select_dept_${facultyId}`)
    .setPlaceholder('เลือกสาขาวิชา')
    .addOptions(
      depts.map(d => ({
        label: d.name.length > 100 ? d.name.substring(0, 97) + '...' : d.name,
        description: d.degree,
        value: d.id,
      }))
    );

  return new ActionRowBuilder().addComponents(menu);
}

function filterDepartments(faculty, degreeFilter) {
  if (!degreeFilter) return faculty.departments;

  const degreeMap = {
    bachelor: 'ป.ตรี',
    master: 'ป.โท',
    doctorate: 'ป.เอก',
    alumni: null,
  };

  const target = degreeMap[degreeFilter];
  if (!target) return faculty.departments;

  return faculty.departments.filter(d => d.degree === target);
}

export function buildDepartmentBackButton() {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('back_to_faculty')
      .setLabel('< ย้อนกลับ')
      .setStyle(ButtonStyle.Secondary),
  );
}

// ===================================================
// Step 4: Year
// ===================================================
export function buildYearEmbed() {
  return new EmbedBuilder()
    .setColor(BU_GOLD)
    .setAuthor({ name: 'BANGKOK UNIVERSITY', iconURL: BU_LOGO })
    .setTitle('เลือกชั้นปี')
    .setDescription(
      stepHeader(4, 4, 'ชั้นปี') + '\n\n' +
      `${LINE}\n\n` +
      YEAR_ROLES.map(y => `\`${y.name}\``).join(DOT) +
      `\n\n${LINE}`
    )
    .setFooter({ text: 'เลือกชั้นปีจากเมนูด้านล่าง แล้วกดถัดไป' });
}

export function buildYearSelect() {
  const menu = new StringSelectMenuBuilder()
    .setCustomId('select_year')
    .setPlaceholder('เลือกชั้นปี')
    .addOptions(
      YEAR_ROLES.map(y => ({
        label: y.name,
        value: y.id,
      }))
    );
  return new ActionRowBuilder().addComponents(menu);
}

export function buildYearButtons() {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('year_next')
      .setLabel('ถัดไป >')
      .setStyle(ButtonStyle.Success),
    new ButtonBuilder()
      .setCustomId('back_to_department')
      .setLabel('< ย้อนกลับ')
      .setStyle(ButtonStyle.Secondary)
  );
}

// ===================================================
// Confirmation Embed (before applying roles)
// ===================================================
export function buildConfirmEmbed(session) {
  const degreeLabel = session.degree === 'alumni' ? 'ศิษย์เก่า' :
    DEGREE_LEVELS.find(d => d.id === session.degree)?.name || '-';

  const faculty = FACULTIES.find(f => f.id === session.faculty);
  const dept = faculty?.departments.find(d => d.id === session.department);
  const year = YEAR_ROLES.find(y => y.id === session.year);

  return new EmbedBuilder()
    .setColor(BU_ORANGE)
    .setAuthor({ name: 'BANGKOK UNIVERSITY', iconURL: BU_LOGO })
    .setTitle('ยืนยันข้อมูลของคุณ')
    .setDescription(
      `${LINE}\n\n` +
      `ตรวจสอบข้อมูลให้ถูกต้องก่อนกดยืนยัน\n\n` +
      `${LINE}`
    )
    .addFields(
      { name: 'ระดับการศึกษา', value: `\`${degreeLabel}\``, inline: true },
      { name: 'ชั้นปี', value: `\`${year?.name || '-'}\``, inline: true },
      { name: '\u200b', value: '\u200b', inline: true },
      { name: 'คณะ', value: `\`${faculty?.name || '-'}\``, inline: false },
      { name: 'สาขาวิชา', value: `\`${dept?.name || '-'}\``, inline: false },
    )
    .setFooter({ text: 'กดยืนยันเพื่อรับยศ หรือกดย้อนกลับเพื่อแก้ไข' });
}

export function buildConfirmButtons() {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('confirm_roles')
      .setLabel('ยืนยัน')
      .setStyle(ButtonStyle.Success),
    new ButtonBuilder()
      .setCustomId('back_to_year')
      .setLabel('< ย้อนกลับ')
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId('cancel_roles')
      .setLabel('ยกเลิก')
      .setStyle(ButtonStyle.Danger),
  );
}

// ===================================================
// Success Embed
// ===================================================
export function buildSuccessEmbed(session) {
  const degreeLabel = session.degree === 'alumni' ? 'ศิษย์เก่า' :
    DEGREE_LEVELS.find(d => d.id === session.degree)?.name || '-';

  const faculty = FACULTIES.find(f => f.id === session.faculty);
  const dept = faculty?.departments.find(d => d.id === session.department);
  const year = YEAR_ROLES.find(y => y.id === session.year);

  return new EmbedBuilder()
    .setColor(BU_SUCCESS)
    .setAuthor({ name: 'COMPLETE', iconURL: BU_LOGO })
    .setTitle('ตั้งค่ายศสำเร็จ')
    .setDescription(
      `${LINE}\n\n` +
      `ยินดีด้วย ยศของคุณถูกตั้งค่าเรียบร้อยแล้ว\n\n` +
      `${LINE}`
    )
    .addFields(
      { name: 'ระดับการศึกษา', value: `\`${degreeLabel}\``, inline: true },
      { name: 'ชั้นปี', value: `\`${year?.name || '-'}\``, inline: true },
      { name: '\u200b', value: '\u200b', inline: true },
      { name: 'คณะ', value: `\`${faculty?.name || '-'}\``, inline: false },
      { name: 'สาขาวิชา', value: `\`${dept?.name || '-'}\``, inline: false },
    )
    .setFooter({ text: 'หากต้องการเปลี่ยน กดปุ่ม "เริ่มเลือกยศ" ใหม่ · ยศเก่าจะถูกลบอัตโนมัติ' })
    .setTimestamp();
}

// ===================================================
// My Roles Embed (Categorized)
// ===================================================
export function buildMyRolesEmbed(member, buRoles) {
  const get = (prefix) => buRoles.find(r => r.startsWith(prefix))?.replace(prefix, '') || '-';

  return new EmbedBuilder()
    .setColor(BU_ORANGE)
    .setAuthor({ name: 'MY ROLES', iconURL: BU_LOGO })
    .setTitle(`ยศของ ${member.displayName}`)
    .setThumbnail(member.user.displayAvatarURL({ size: 128 }))
    .addFields(
      { name: 'ระดับการศึกษา', value: `\`${get('BU | ')}\``, inline: true },
      { name: 'ชั้นปี', value: `\`${get('Year | ')}\``, inline: true },
      { name: '\u200b', value: '\u200b', inline: true },
      { name: 'คณะ', value: `\`${get('Faculty | ')}\``, inline: false },
      { name: 'สาขาวิชา', value: `\`${get('Dept | ')}\``, inline: false },
    )
    .setFooter({ text: 'Bangkok University Discord', iconURL: BU_LOGO })
    .setTimestamp();
}

// ===================================================
// Log Embed (Admin notification)
// ===================================================
export function buildLogEmbed(member, action, details) {
  return new EmbedBuilder()
    .setColor(action === 'verify' ? BU_SUCCESS : BU_INFO)
    .setAuthor({ name: action === 'verify' ? 'VERIFIED' : 'ROLE ASSIGNED', iconURL: BU_LOGO })
    .setDescription(
      `**${member.displayName}** (\`${member.user.tag}\`)\n\n` +
      details
    )
    .setThumbnail(member.user.displayAvatarURL({ size: 64 }))
    .setFooter({ text: `User ID: ${member.id}` })
    .setTimestamp();
}

// ===================================================
// Find Friends Panel — ห้องหาเพื่อนในคณะ
// ===================================================
export function buildFindFriendsEmbed() {
  return new EmbedBuilder()
    .setColor(BU_ORANGE)
    .setAuthor({ name: 'BANGKOK UNIVERSITY', iconURL: BU_LOGO })
    .setTitle('หาเพื่อนในคณะ')
    .setThumbnail(BU_LOGO)
    .setDescription(
      `> *เชื่อมต่อกับเพื่อนร่วมคณะของคุณ*\n\n` +
      `${LINE}\n\n` +
      `กดปุ่มด้านล่างเพื่อดูรายชื่อสมาชิกที่อยู่คณะเดียวกับคุณ\n\n` +
      `แสดงข้อมูล:\n` +
      `\`  1  \`  ชื่อ Discord\n` +
      `\`  2  \`  สาขาวิชา\n` +
      `\`  3  \`  ชั้นปี\n` +
      `\`  4  \`  Instagram (ถ้ามี)\n\n` +
      `ตั้งค่า IG ด้วยคำสั่ง \`/setig\`\n\n` +
      `${LINE}`
    )
    .setFooter({ text: 'Bangkok University · Find Friends', iconURL: BU_LOGO })
    .setTimestamp();
}

export function buildFindFriendsButton() {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('find_friends')
      .setLabel('ดูเพื่อนในคณะ')
      .setStyle(ButtonStyle.Primary),
  );
}

export function buildFriendsListEmbed(facultyName, members, page, totalPages, totalCount) {
  const list = members.length > 0
    ? members.map((m, i) => {
        const dept = m.roles.cache.find(r => r.name.startsWith('Dept | '))?.name.replace('Dept | ', '') || '-';
        const year = m.roles.cache.find(r => r.name.startsWith('Year | '))?.name.replace('Year | ', '') || '-';
        const ig = getUserIG(m.id);
        const num = page * 10 + i + 1;
        const igLine = ig ? `\n      IG: \`@${ig}\`` : '';
        return `\`${String(num).padStart(2, ' ')}\`  **${m.displayName}**\n` +
               `      สาขา: \`${dept}\`  ·  ชั้นปี: \`${year}\`` + igLine;
      }).join('\n\n')
    : '*ยังไม่มีสมาชิกคนอื่นในคณะนี้*';

  return new EmbedBuilder()
    .setColor(BU_INFO)
    .setAuthor({ name: 'BANGKOK UNIVERSITY', iconURL: BU_LOGO })
    .setTitle(`เพื่อนในคณะ — ${facultyName}`)
    .setDescription(
      `${LINE}\n\n` +
      `สมาชิกทั้งหมด: **${totalCount}** คน\n\n` +
      list +
      `\n\n${LINE}`
    )
    .setFooter({ text: `หน้า ${page + 1}/${totalPages} · Bangkok University`, iconURL: BU_LOGO })
    .setTimestamp();
}

export function buildFriendsPagination(page, totalPages, roleId = '') {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId(`friends_prev_${page}_${roleId}`)
      .setLabel('< ก่อน��น้า')
      .setStyle(ButtonStyle.Secondary)
      .setDisabled(page === 0),
    new ButtonBuilder()
      .setCustomId(`friends_next_${page}_${roleId}`)
      .setLabel('ถัดไป >')
      .setStyle(ButtonStyle.Secondary)
      .setDisabled(page >= totalPages - 1),
  );
}

export function buildFriendsPickFacultyEmbed() {
  return new EmbedBuilder()
    .setColor(BU_INFO)
    .setAuthor({ name: 'BANGKOK UNIVERSITY', iconURL: BU_LOGO })
    .setTitle('เลือกคณะที่ต้องการดู')
    .setDescription(
      `${LINE}\n\n` +
      `คุณมียศหลายคณะ กรุณาเลือกคณะที่ต้องการดูเพื่อนร่วมคณะ\n\n` +
      `${LINE}`
    )
    .setFooter({ text: 'Bangkok University · Find Friends', iconURL: BU_LOGO });
}

export function buildFriendsPickFacultySelect(facultyRoles) {
  const menu = new StringSelectMenuBuilder()
    .setCustomId('friends_pick_faculty')
    .setPlaceholder('เลือกคณะ')
    .addOptions(
      [...facultyRoles.values()].map(r => ({
        label: r.name.replace('Faculty | ', ''),
        value: r.id,
      }))
    );
  return new ActionRowBuilder().addComponents(menu);
}

// ===================================================
// Info Embed
// ===================================================
export function buildInfoEmbed() {
  const totalDepts = FACULTIES.reduce((sum, f) => sum + f.departments.length, 0);

  return new EmbedBuilder()
    .setColor(BU_ORANGE)
    .setAuthor({ name: 'BANGKOK UNIVERSITY', iconURL: BU_LOGO })
    .setTitle('ข้อมูลระบบรับยศ')
    .setThumbnail(BU_LOGO)
    .setDescription(
      `${LINE}\n\n` +
      `**สถิติ**\n` +
      `คณะทั้งหมด: \`${FACULTIES.length}\` คณะ\n` +
      `สาขาวิชาทั้งหมด: \`${totalDepts}\` สาขา\n\n` +
      `**คำสั่ง**\n` +
      `\`/setup\` — ส่ง Role Panel ไปยังช่อง (Admin)\n` +
      `\`/info\` — แสดงข้อมูลคณะและสาขาทั้งหมด\n` +
      `\`/myroles\` — ดูยศปัจจุบันของคุณ\n` +
      `\`/resetroles\` — รีเซ็ตยศทั้งหมด\n` +
      `\`/friends\` — ดูรายชื่อเพื่อนในคณะเดียวกัน\n` +
      `\`/setig\` — ตั้งค่า Instagram ของคุณ\n\n` +
      `**หมายเหตุ**\n` +
      `การเลือกยศใหม่จะลบยศเก่าอัตโนมัติ\n` +
      `บอทจะสร้าง Role ให้อัตโนมัติหากยังไม่มีใน Server\n\n` +
      `${LINE}`
    )
    .setFooter({ text: 'BU Role Bot v2.0', iconURL: BU_LOGO });
}
