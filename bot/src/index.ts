import 'dotenv/config';
import { Client, GatewayIntentBits, REST, Routes, Events } from 'discord.js';
import { data as raidCommand, execute as executeRaid } from './commands/raid';
import { handleInteraction } from './interactions';
import { startApiServer } from './api/server';

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages]
});

client.once(Events.ClientReady, async (c) => {
  console.log(`Ready! Logged in as ${c.user.tag}`);
  
  // コマンドの登録
  const rest = new REST().setToken(process.env.DISCORD_TOKEN!);
  try {
    console.log('Started refreshing application (/) commands.');
    await rest.put(
      Routes.applicationCommands(c.user.id),
      { body: [raidCommand.toJSON()] },
    );
    console.log('Successfully reloaded application (/) commands.');
  } catch (error) {
    console.error(error);
  }
});

client.on(Events.InteractionCreate, async (interaction) => {
  try {
    if (interaction.isChatInputCommand()) {
      if (interaction.commandName === 'raid') {
        await executeRaid(interaction);
      }
    } else {
      await handleInteraction(interaction);
    }
  } catch (error) {
    console.error(error);
    if (interaction.isRepliable() && !interaction.replied) {
      await interaction.reply({ content: 'エラーが発生しました。', ephemeral: true }).catch(() => {});
    }
  }
});

// Expressサーバーの起動
startApiServer();

// Discord Botのログイン
client.login(process.env.DISCORD_TOKEN!);
