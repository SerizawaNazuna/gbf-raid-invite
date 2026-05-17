"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const discord_js_1 = require("discord.js");
const raid_1 = require("./commands/raid");
const interactions_1 = require("./interactions");
const server_1 = require("./api/server");
const client = new discord_js_1.Client({
    intents: [discord_js_1.GatewayIntentBits.Guilds, discord_js_1.GatewayIntentBits.GuildMessages]
});
client.once(discord_js_1.Events.ClientReady, async (c) => {
    console.log(`Ready! Logged in as ${c.user.tag}`);
    // コマンドの登録
    const rest = new discord_js_1.REST().setToken(process.env.DISCORD_TOKEN);
    try {
        console.log('Started refreshing application (/) commands.');
        await rest.put(discord_js_1.Routes.applicationCommands(c.user.id), { body: [raid_1.data.toJSON()] });
        console.log('Successfully reloaded application (/) commands.');
    }
    catch (error) {
        console.error(error);
    }
});
client.on(discord_js_1.Events.InteractionCreate, async (interaction) => {
    try {
        if (interaction.isChatInputCommand()) {
            if (interaction.commandName === 'raid') {
                await (0, raid_1.execute)(interaction);
            }
        }
        else {
            await (0, interactions_1.handleInteraction)(interaction);
        }
    }
    catch (error) {
        console.error(error);
        if (interaction.isRepliable() && !interaction.replied) {
            await interaction.reply({ content: 'エラーが発生しました。', ephemeral: true }).catch(() => { });
        }
    }
});
// Expressサーバーの起動
(0, server_1.startApiServer)();
// Discord Botのログイン
client.login(process.env.DISCORD_TOKEN);
