"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleInteraction = handleInteraction;
const discord_js_1 = require("discord.js");
const client_1 = require("../client");
const ELEMENTS = [
    { label: '火', value: 'fire' },
    { label: '水', value: 'water' },
    { label: '土', value: 'earth' },
    { label: '風', value: 'wind' },
    { label: '光', value: 'light' },
    { label: '闇', value: 'dark' },
];
const joinState = new Map();
async function handleInteraction(interaction) {
    if (interaction.isStringSelectMenu()) {
        if (interaction.customId === 'raid_select_for_create') {
            const raidName = interaction.values[0];
            const modal = new discord_js_1.ModalBuilder()
                .setCustomId(`raid_create_modal_${raidName}`)
                .setTitle('募集詳細の入力');
            const dateInput = new discord_js_1.TextInputBuilder()
                .setCustomId('dateInput')
                .setLabel('募集日時')
                .setStyle(discord_js_1.TextInputStyle.Short)
                .setPlaceholder('例: 本日 22:00〜')
                .setRequired(true);
            const memoInput = new discord_js_1.TextInputBuilder()
                .setCustomId('memoInput')
                .setLabel('メモ')
                .setStyle(discord_js_1.TextInputStyle.Paragraph)
                .setRequired(false);
            modal.addComponents(new discord_js_1.ActionRowBuilder().addComponents(dateInput), new discord_js_1.ActionRowBuilder().addComponents(memoInput));
            await interaction.showModal(modal);
        }
        else if (interaction.customId.startsWith('join_pref_')) {
            const stateKey = `${interaction.user.id}_${interaction.customId.split('_')[2]}`;
            const state = joinState.get(stateKey) || { pref: null, play: [] };
            state.pref = interaction.values[0] || null;
            joinState.set(stateKey, state);
            await interaction.deferUpdate();
        }
        else if (interaction.customId.startsWith('join_play_')) {
            const stateKey = `${interaction.user.id}_${interaction.customId.split('_')[2]}`;
            const state = joinState.get(stateKey) || { pref: null, play: [] };
            state.play = interaction.values;
            joinState.set(stateKey, state);
            await interaction.deferUpdate();
        }
    }
    else if (interaction.isModalSubmit()) {
        if (interaction.customId.startsWith('raid_create_modal_')) {
            const raidName = interaction.customId.replace('raid_create_modal_', '');
            const date = interaction.fields.getTextInputValue('dateInput');
            const memo = interaction.fields.getTextInputValue('memoInput');
            const raid = await client_1.prisma.raid.create({
                data: {
                    name: raidName,
                    date: date,
                    memo: memo,
                    channelId: interaction.channelId,
                }
            });
            const embed = buildRaidEmbed(raid, []);
            const components = buildRaidComponents(raid.id);
            const channel = interaction.channel;
            if (!channel || !('send' in channel))
                return;
            const message = await channel.send({
                embeds: [embed],
                components: components,
            });
            await client_1.prisma.raid.update({
                where: { id: raid.id },
                data: { messageId: message.id }
            });
            await interaction.reply({ content: '募集を作成しました！', ephemeral: true });
            // パネルは消す
            if (interaction.message) {
                await interaction.message.delete().catch(() => { });
            }
        }
    }
    else if (interaction.isButton()) {
        if (interaction.customId.startsWith('raid_join_') || interaction.customId.startsWith('raid_edit_')) {
            const raidId = interaction.customId.split('_')[2];
            const participant = await client_1.prisma.participant.findFirst({
                where: { raidId, userId: interaction.user.id }
            });
            const stateKey = `${interaction.user.id}_${raidId}`;
            const initialPlay = participant ? JSON.parse(participant.playableElements) : [];
            joinState.set(stateKey, {
                pref: participant?.preferredElement || null,
                play: initialPlay
            });
            const prefSelect = new discord_js_1.StringSelectMenuBuilder()
                .setCustomId(`join_pref_${raidId}`)
                .setPlaceholder('優先して参加したい属性 (任意)')
                .setMinValues(0)
                .setMaxValues(1)
                .addOptions(ELEMENTS.map(e => new discord_js_1.StringSelectMenuOptionBuilder().setLabel(e.label).setValue(e.value)));
            const playSelect = new discord_js_1.StringSelectMenuBuilder()
                .setCustomId(`join_play_${raidId}`)
                .setPlaceholder('参加できる属性 (複数可)')
                .setMinValues(1)
                .setMaxValues(6)
                .addOptions(ELEMENTS.map(e => new discord_js_1.StringSelectMenuOptionBuilder().setLabel(e.label).setValue(e.value)));
            const submitBtn = new discord_js_1.ButtonBuilder()
                .setCustomId(`join_submit_${raidId}`)
                .setLabel('確定する')
                .setStyle(discord_js_1.ButtonStyle.Primary);
            const row1 = new discord_js_1.ActionRowBuilder().addComponents(prefSelect);
            const row2 = new discord_js_1.ActionRowBuilder().addComponents(playSelect);
            const row3 = new discord_js_1.ActionRowBuilder().addComponents(submitBtn);
            await interaction.reply({
                content: '参加する属性を選択してください。\n上のドロップダウンで「優先したい属性」、下のドロップダウンで「参加可能なすべての属性」を選択してください。',
                components: [row1, row2, row3],
                ephemeral: true,
            });
        }
        else if (interaction.customId.startsWith('join_submit_')) {
            const raidId = interaction.customId.split('_')[2];
            const stateKey = `${interaction.user.id}_${raidId}`;
            const state = joinState.get(stateKey);
            if (!state || state.play.length === 0) {
                await interaction.reply({ content: '参加可能な属性が選択されていません。再度お試しください。', ephemeral: true });
                return;
            }
            const raid = await client_1.prisma.raid.findUnique({ where: { id: raidId } });
            if (!raid)
                return;
            const participant = await client_1.prisma.participant.findFirst({
                where: { raidId, userId: interaction.user.id }
            });
            if (participant) {
                await client_1.prisma.participant.update({
                    where: { id: participant.id },
                    data: {
                        preferredElement: state.pref,
                        playableElements: JSON.stringify(state.play),
                        userName: interaction.user.username,
                        avatarUrl: interaction.user.displayAvatarURL(),
                    }
                });
            }
            else {
                await client_1.prisma.participant.create({
                    data: {
                        raidId,
                        userId: interaction.user.id,
                        userName: interaction.user.username,
                        avatarUrl: interaction.user.displayAvatarURL(),
                        preferredElement: state.pref,
                        playableElements: JSON.stringify(state.play),
                    }
                });
            }
            await updateRaidMessage(raidId, interaction.client);
            await interaction.reply({ content: '参加表明を保存しました！', ephemeral: true });
            joinState.delete(stateKey);
        }
        else if (interaction.customId.startsWith('raid_leave_')) {
            const raidId = interaction.customId.split('_')[2];
            const participant = await client_1.prisma.participant.findFirst({
                where: { raidId, userId: interaction.user.id }
            });
            if (participant) {
                await client_1.prisma.participant.delete({ where: { id: participant.id } });
                await updateRaidMessage(raidId, interaction.client);
                await interaction.reply({ content: '参加を辞退しました。', ephemeral: true });
            }
            else {
                await interaction.reply({ content: 'あなたは参加していません。', ephemeral: true });
            }
        }
    }
}
async function updateRaidMessage(raidId, client) {
    const raid = await client_1.prisma.raid.findUnique({
        where: { id: raidId },
        include: { participants: true }
    });
    if (!raid || !raid.messageId)
        return;
    const channel = await client.channels.fetch(raid.channelId).catch(() => null);
    if (!channel || !channel.isTextBased())
        return;
    const message = await channel.messages.fetch(raid.messageId).catch(() => null);
    if (!message)
        return;
    const embed = buildRaidEmbed(raid, raid.participants);
    await message.edit({ embeds: [embed] });
}
function buildRaidEmbed(raid, participants) {
    const elementMap = {
        fire: '火', water: '水', earth: '土', wind: '風', light: '光', dark: '闇'
    };
    const participantList = participants.map(p => {
        const pref = p.preferredElement ? ` (優先: ${elementMap[p.preferredElement]})` : '';
        return `- ${p.userName}${pref}`;
    }).join('\n') || 'まだ誰も参加していません';
    return new discord_js_1.EmbedBuilder()
        .setTitle(`【募集】${raid.name}`)
        .addFields({ name: '日時', value: raid.date }, { name: 'メモ', value: raid.memo || 'なし' }, { name: `参加者 (${participants.length}名)`, value: participantList })
        .setColor('#ff9900');
}
function buildRaidComponents(raidId) {
    const row = new discord_js_1.ActionRowBuilder().addComponents(new discord_js_1.ButtonBuilder()
        .setCustomId(`raid_join_${raidId}`)
        .setLabel('参加 / 変更')
        .setStyle(discord_js_1.ButtonStyle.Success), new discord_js_1.ButtonBuilder()
        .setCustomId(`raid_leave_${raidId}`)
        .setLabel('辞退')
        .setStyle(discord_js_1.ButtonStyle.Danger), new discord_js_1.ButtonBuilder()
        .setLabel('参加状況を見る')
        .setStyle(discord_js_1.ButtonStyle.Link)
        .setURL(`${process.env.WEB_URL || 'http://localhost:5173'}/raid/${raidId}`));
    return [row];
}
