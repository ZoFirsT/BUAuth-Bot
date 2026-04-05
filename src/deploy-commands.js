import { REST, Routes, SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import 'dotenv/config';

const commands = [
  new SlashCommandBuilder()
    .setName('setup')
    .setDescription('ส่ง Role Panel ไปยังช่องปัจจุบัน')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  new SlashCommandBuilder()
    .setName('info')
    .setDescription('แสดงข้อมูลคณะและสาขาทั้งหมด'),

  new SlashCommandBuilder()
    .setName('myroles')
    .setDescription('ดูยศปัจจุบันของคุณ'),

  new SlashCommandBuilder()
    .setName('resetroles')
    .setDescription('รีเซ็ตยศทั้งหมดของคุณ'),
].map(cmd => cmd.toJSON());

const rest = new REST().setToken(process.env.DISCORD_TOKEN);

(async () => {
  try {
    console.log('[DEPLOY] Registering slash commands...');

    if (process.env.GUILD_ID) {
      await rest.put(
        Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID),
        { body: commands }
      );
      console.log('[DEPLOY] Guild commands registered successfully.');
    } else {
      await rest.put(
        Routes.applicationCommands(process.env.CLIENT_ID),
        { body: commands }
      );
      console.log('[DEPLOY] Global commands registered successfully.');
    }
  } catch (error) {
    console.error('[DEPLOY] Error:', error);
  }
})();
