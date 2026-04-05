import { Client, GatewayIntentBits, EmbedBuilder } from 'discord.js';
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
} from './utils/embeds.js';

// ===================================================
// Bangkok University Role Bot v2.0
// discord.js v14 — Premium Design
// ===================================================

// Channel & Role IDs
const VERIFY_CHANNEL_ID = '1490380967263736073';
const VERIFY_ROLE_ID = '1490399783628705935';
const FACULTY_CHANNEL_ID = '1490395645331243068';
const LOG_CHANNEL_ID = process.env.LOG_CHANNEL_ID || null;

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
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

      await interaction.reply({ content: 'ส่ง Panel ทั้ง 2 ห้องเรียบร้อยแล้ว', flags: 64 });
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

    // /resetroles
    if (commandName === 'resetroles') {
      const prefixes = ['BU | ', 'Faculty | ', 'Dept | ', 'Year | '];
      const member = interaction.member;
      const rolesToRemove = member.roles.cache.filter(r =>
        prefixes.some(p => r.name.startsWith(p))
      );

      for (const [, role] of rolesToRemove) {
        await member.roles.remove(role).catch(() => {});
      }

      await interaction.reply({
        content: 'ยศทั้งหมดถูกรีเซ็ตเรียบร้อยแล้ว',
        flags: 64,
      });
      return;
    }
  }

  // ---- Component Interactions ----
  if (interaction.isButton() || interaction.isStringSelectMenu()) {
    try {
      // Verify button
      if (interaction.isButton() && interaction.customId === 'verify_accept') {
        const member = interaction.member;
        const guild = interaction.guild;

        const verifyRole = guild.roles.cache.get(VERIFY_ROLE_ID);
        if (verifyRole) {
          await member.roles.add(verifyRole);
        }

        // Log verification
        if (LOG_CHANNEL_ID) {
          const logEmbed = buildLogEmbed(member, 'verify', 'ยืนยันตัวตนสำเร็จ');
          const logChannel = guild.channels.cache.get(LOG_CHANNEL_ID);
          if (logChannel) await logChannel.send({ embeds: [logEmbed] }).catch(() => {});
        }

        await interaction.reply({
          content: `ยินดีต้อนรับสู่ Bangkok University Discord\nไปเลือกคณะและสาขาของคุณได้ที่ <#${FACULTY_CHANNEL_ID}>`,
          flags: 64,
        });

        // Welcome DM
        try {
          await member.send(
            `**ยินดีต้อนรับสู่ Bangkok University Discord**\n\n` +
            `คุณได้รับยศเข้า Server เรียบร้อยแล้ว\n` +
            `ไปเลือกคณะและสาขาของคุณได้ที่ <#${FACULTY_CHANNEL_ID}>`
          );
        } catch {
          // DM blocked
        }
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
