import { Client, GatewayIntentBits, EmbedBuilder, ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder } from 'discord.js';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: resolve(__dirname, '..', '.env') });
import { handleInteraction } from './handlers/roleSelect.js';
import {
  buildWelcomeEmbed, buildStartButton,
  buildVerifyEmbed, buildVerifyButton,
  buildInfoEmbed, buildMyRolesEmbed, buildLogEmbed,
  buildFindFriendsEmbed, buildFindFriendsButton,
  buildFriendsListEmbed, buildFriendsPagination,
  buildFriendsPickFacultyEmbed, buildFriendsPickFacultySelect,
} from './utils/embeds.js';
import { setUserIG } from './data/userStore.js';

// ===================================================
// Bangkok University Role Bot v2.0
// discord.js v14 — Premium Design
// ===================================================

// Channel & Role IDs
const VERIFY_CHANNEL_ID = '1490380967263736073';
const VERIFY_ROLE_ID = '1490399783628705935';
const FACULTY_CHANNEL_ID = '1490395645331243068';
const FRIENDS_CHANNEL_ID = process.env.FRIENDS_CHANNEL_ID || '1480212500531380483';
const LOG_CHANNEL_ID = process.env.LOG_CHANNEL_ID || null;

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
  ],
});

// ---- Ready ----
client.once('ready', () => {
  console.log(`[BU BOT] Online as ${client.user.tag}`);
  console.log(`[BU BOT] Serving ${client.guilds.cache.size} guild(s)`);
});

// ---- Slash Commands ----
client.on('interactionCreate', async (interaction) => {
  if (interaction.isChatInputCommand()) {
    const { commandName } = interaction;

    // /setup
    if (commandName === 'setup') {
      const guild = interaction.guild;

      const verifyChannel = guild.channels.cache.get(VERIFY_CHANNEL_ID);
      if (verifyChannel) {
        await verifyChannel.send({
          embeds: [buildVerifyEmbed(FACULTY_CHANNEL_ID)],
          components: [buildVerifyButton()],
        });
      }

      const facultyChannel = guild.channels.cache.get(FACULTY_CHANNEL_ID);
      if (facultyChannel) {
        await facultyChannel.send({
          embeds: [buildWelcomeEmbed()],
          components: [buildStartButton()],
        });
      }

      let friendsSent = false;
      if (FRIENDS_CHANNEL_ID) {
        const friendsChannel = guild.channels.cache.get(FRIENDS_CHANNEL_ID);
        if (friendsChannel) {
          try {
            await friendsChannel.send({
              embeds: [buildFindFriendsEmbed()],
              components: [buildFindFriendsButton()],
            });
            friendsSent = true;
          } catch (err) {
            console.error('[WARN] ไม่สามารถส่ง Panel หาเพื่อนได้:', err.message);
          }
        }
      }

      const panelCount = 2 + (friendsSent ? 1 : 0);
      const warn = FRIENDS_CHANNEL_ID && !friendsSent ? '\n⚠️ ส่ง Panel หาเพื่อนไม่ได้ — บอทอาจไม่มีสิทธิ์เข้าห้องนั้น' : '';
      await interaction.reply({ content: `ส่ง Panel เรียบร้อยแล้ว (${panelCount} ห้อง)${warn}`, flags: 64 });
      return;
    }

    // /info
    if (commandName === 'info') {
      await interaction.reply({ embeds: [buildInfoEmbed()], flags: 64 });
      return;
    }

    // /myroles
    if (commandName === 'myroles') {
      const prefixes = ['BU | ', 'Faculty | ', 'Dept | ', 'Year | '];
      const member = interaction.member;
      const buRoles = member.roles.cache
        .filter(r => prefixes.some(p => r.name.startsWith(p)))
        .map(r => r.name);

      if (buRoles.length === 0) {
        await interaction.reply({
          content: 'คุณยังไม่มียศ กดปุ่ม "เริ่มเลือกยศ" ที่ Role Panel เพื่อเริ่มต้น',
          flags: 64,
        });
        return;
      }

      await interaction.reply({
        embeds: [buildMyRolesEmbed(member, buRoles)],
        flags: 64,
      });
      return;
    }

    // /friends
    if (commandName === 'friends') {
      const member = interaction.member;
      const facultyRoles = member.roles.cache.filter(r => r.name.startsWith('Faculty | '));

      if (facultyRoles.size === 0) {
        await interaction.reply({
          content: 'คุณยังไม่มียศคณะ กรุณาเลือกคณะก่อนที่ห้องเลือกยศ',
          flags: 64,
        });
        return;
      }

      if (facultyRoles.size > 1) {
        await interaction.reply({
          embeds: [buildFriendsPickFacultyEmbed()],
          components: [buildFriendsPickFacultySelect(facultyRoles)],
          flags: 64,
        });
        return;
      }

      await interaction.deferReply({ flags: 64 });
      const facultyRole = facultyRoles.first();
      const facultyName = facultyRole.name.replace('Faculty | ', '');
      const friends = facultyRole.members.filter(m =>
        !m.user.bot && m.id !== member.id
      );

      const page = 0;
      const perPage = 10;
      const totalPages = Math.max(1, Math.ceil(friends.size / perPage));
      const friendsArray = [...friends.values()];
      const pageMembers = friendsArray.slice(0, perPage);

      await interaction.editReply({
        embeds: [buildFriendsListEmbed(facultyName, pageMembers, page, totalPages, friends.size)],
        components: totalPages > 1 ? [buildFriendsPagination(page, totalPages, facultyRole.id)] : [],
      });
      return;
    }

    // /setig
    if (commandName === 'setig') {
      const raw = interaction.options.getString('ig')?.trim() || '';
      let ig = raw.replace(/^@/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//, '').replace(/\/+$/, '');

      setUserIG(interaction.user.id, ig || null);

      if (ig) {
        await interaction.reply({
          content: `ตั้งค่า Instagram เป็น **@${ig}** เรียบร้อยแล้ว`,
          flags: 64,
        });
      } else {
        await interaction.reply({
          content: 'ลบ Instagram เรียบร้อยแล้ว',
          flags: 64,
        });
      }
      return;
    }

    // /resetroles
    if (commandName === 'resetroles') {
      await interaction.deferReply({ flags: 64 });

      const prefixes = ['BU | ', 'Faculty | ', 'Dept | ', 'Year | '];
      const member = interaction.member;
      const rolesToRemove = member.roles.cache.filter(r =>
        prefixes.some(p => r.name.startsWith(p))
      );

      for (const [, role] of rolesToRemove) {
        await member.roles.remove(role).catch(() => {});
      }

      await interaction.editReply({
        content: 'ยศทั้งหมดถูกรีเซ็ตเรียบร้อยแล้ว',
      });
      return;
    }
  }

  // ---- Modal Submit: Verify + IG ----
  if (interaction.isModalSubmit() && interaction.customId === 'verify_modal') {
    await interaction.deferReply({ flags: 64 });

    const rawIG = interaction.fields.getTextInputValue('ig_input').trim();
    // Clean IG: remove @ prefix and URL prefix
    let ig = rawIG.replace(/^@/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//, '');
    if (ig) ig = ig.replace(/\/+$/, ''); // trim trailing slashes

    const member = interaction.member;
    const guild = interaction.guild;

    // Save IG (even if empty)
    setUserIG(member.id, ig || null);

    try {
      const verifyRole = guild.roles.cache.get(VERIFY_ROLE_ID);
      if (verifyRole) {
        await member.roles.add(verifyRole);
      }
    } catch (err) {
      console.error('[ERROR] Verify role add:', err);
      await interaction.editReply({
        content: 'เกิดข้อผิดพลาดในการให้ยศ กรุณาลองใหม่อีกครั้ง',
      });
      return;
    }

    // Log verification
    if (LOG_CHANNEL_ID) {
      const igText = ig ? `\nIG: \`@${ig}\`` : '';
      const logEmbed = buildLogEmbed(member, 'verify', `ยืนยันตัวตนสำเร็จ${igText}`);
      const logChannel = guild.channels.cache.get(LOG_CHANNEL_ID);
      if (logChannel) await logChannel.send({ embeds: [logEmbed] }).catch(() => {});
    }

    const igMsg = ig ? `\nInstagram: **@${ig}**` : '';
    await interaction.editReply({
      content: `ยินดีต้อนรับสู่ Bangkok University Discord${igMsg}\nไปเลือกคณะและสาขาของคุณได้ที่ <#${FACULTY_CHANNEL_ID}>`,
    });

    // Welcome DM
    try {
      await member.send(
        `**ยินดีต้อนรับสู่ Bangkok University Discord**\n\n` +
        `คุณได้รับยศเข้า Server เรียบร้อยแล้ว\n` +
        (ig ? `Instagram ของคุณ: **@${ig}** (จะแสดงในห้องหาเพื่อน)\n` : '') +
        `ไปเลือกคณะและสาขาของคุณได้ที่ <#${FACULTY_CHANNEL_ID}>\n\n` +
        `หากต้องการเปลี่ยน IG ภายหลัง ใช้คำสั่ง \`/setig\``
      );
    } catch {
      // DM blocked
    }
    return;
  }

  // ---- Component Interactions ----
  if (interaction.isButton() || interaction.isStringSelectMenu()) {
    try {
      // Verify button → Show Modal for IG
      if (interaction.isButton() && interaction.customId === 'verify_accept') {
        const modal = new ModalBuilder()
          .setCustomId('verify_modal')
          .setTitle('ยืนยันตัวตน — Bangkok University');

        const igInput = new TextInputBuilder()
          .setCustomId('ig_input')
          .setLabel('Instagram (ไม่บังคับ — เว้นว่างได้)')
          .setPlaceholder('เช่น bu_university')
          .setStyle(TextInputStyle.Short)
          .setRequired(false)
          .setMaxLength(30);

        modal.addComponents(new ActionRowBuilder().addComponents(igInput));
        await interaction.showModal(modal);
        return;
      }

      // All other interactions
      await handleInteraction(interaction, LOG_CHANNEL_ID);
    } catch (error) {
      // Ignore expired interactions (10062)
      if (error.code === 10062) return;
      console.error('[ERROR] Interaction handler:', error);
      try {
        const reply = {
          content: 'เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง',
          flags: 64,
        };
        if (interaction.replied || interaction.deferred) {
          await interaction.followUp(reply);
        } else {
          await interaction.reply(reply);
        }
      } catch {
        // interaction already expired, ignore
      }
    }
  }
});

// Prevent crash on unhandled rejections
process.on('unhandledRejection', (error) => {
  console.error('[UNHANDLED]', error.message || error);
});

// ---- Login ----
client.login(process.env.DISCORD_TOKEN);
