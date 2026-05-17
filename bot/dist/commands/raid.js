"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.data = void 0;
exports.execute = execute;
const discord_js_1 = require("discord.js");
exports.data = new discord_js_1.SlashCommandBuilder()
    .setName('raid')
    .setDescription('新しいマルチバトルの募集を作成します');
const RAIDS = [
    { label: 'スーパーアルティメットバハムート', value: 'スパバハ' },
    { label: '天元たる多神教', value: '天元' },
    { label: 'ルシファー・ゼロ', value: 'ルシゼロ' },
    { label: '極致の証（その他）', value: 'その他' }
];
async function execute(interaction) {
    const select = new discord_js_1.StringSelectMenuBuilder()
        .setCustomId('raid_select_for_create')
        .setPlaceholder('募集するマルチバトルを選択してください')
        .addOptions(RAIDS.map(raid => new discord_js_1.StringSelectMenuOptionBuilder()
        .setLabel(raid.label)
        .setValue(raid.value)));
    const row = new discord_js_1.ActionRowBuilder()
        .addComponents(select);
    await interaction.reply({
        content: '募集するマルチバトルを選択してください:',
        components: [row],
        ephemeral: true, // Only the user executing the command sees this
    });
}
