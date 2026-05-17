import { Interaction, ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder, EmbedBuilder, ButtonBuilder, ButtonStyle, StringSelectMenuBuilder, StringSelectMenuOptionBuilder, Message } from 'discord.js';
import { prisma } from '../client';

const ELEMENTS = [
  { label: '火', value: 'fire' },
  { label: '水', value: 'water' },
  { label: '土', value: 'earth' },
  { label: '風', value: 'wind' },
  { label: '光', value: 'light' },
  { label: '闇', value: 'dark' },
];

const joinState = new Map<string, { pref: string | null, play: string[] }>();

export async function handleInteraction(interaction: Interaction) {
  if (interaction.isStringSelectMenu()) {
    if (interaction.customId === 'raid_select_for_create') {
      const raidName = interaction.values[0];
      
      const modal = new ModalBuilder()
        .setCustomId(`raid_create_modal_${raidName}`)
        .setTitle('募集詳細の入力');

      const dateInput = new TextInputBuilder()
        .setCustomId('dateInput')
        .setLabel('募集日時')
        .setStyle(TextInputStyle.Short)
        .setPlaceholder('例: 本日 22:00〜')
        .setRequired(true);

      const memoInput = new TextInputBuilder()
        .setCustomId('memoInput')
        .setLabel('メモ')
        .setStyle(TextInputStyle.Paragraph)
        .setRequired(false);

      modal.addComponents(
        new ActionRowBuilder<TextInputBuilder>().addComponents(dateInput),
        new ActionRowBuilder<TextInputBuilder>().addComponents(memoInput)
      );

      await interaction.showModal(modal);
    } else if (interaction.customId.startsWith('join_pref_')) {
      const stateKey = `${interaction.user.id}_${interaction.customId.split('_')[2]}`;
      const state = joinState.get(stateKey) || { pref: null, play: [] };
      state.pref = interaction.values[0] || null;
      joinState.set(stateKey, state);
      await interaction.deferUpdate();
    } else if (interaction.customId.startsWith('join_play_')) {
      const stateKey = `${interaction.user.id}_${interaction.customId.split('_')[2]}`;
      const state = joinState.get(stateKey) || { pref: null, play: [] };
      state.play = interaction.values;
      joinState.set(stateKey, state);
      await interaction.deferUpdate();
    }
  } else if (interaction.isModalSubmit()) {
    if (interaction.customId.startsWith('raid_create_modal_')) {
      const raidName = interaction.customId.replace('raid_create_modal_', '');
      const date = interaction.fields.getTextInputValue('dateInput');
      const memo = interaction.fields.getTextInputValue('memoInput');

      const raid = await prisma.raid.create({
        data: {
          name: raidName,
          date: date,
          memo: memo,
          channelId: interaction.channelId!,
        }
      });

      const embed = buildRaidEmbed(raid, []);
      const components = buildRaidComponents(raid.id);

      const channel = interaction.channel;
      if (!channel || !('send' in channel)) return;

      const message = await channel.send({
        embeds: [embed],
        components: components,
      });

      await prisma.raid.update({
        where: { id: raid.id },
        data: { messageId: message.id }
      });

      await interaction.reply({ content: '募集を作成しました！', ephemeral: true });
      // パネルは消す
      if (interaction.message) {
         await interaction.message.delete().catch(() => {});
      }
    }
  } else if (interaction.isButton()) {
    if (interaction.customId.startsWith('raid_join_') || interaction.customId.startsWith('raid_edit_')) {
      const raidId = interaction.customId.split('_')[2];
      
      const participant = await prisma.participant.findFirst({
        where: { raidId, userId: interaction.user.id }
      });

      const stateKey = `${interaction.user.id}_${raidId}`;
      const initialPlay = participant ? JSON.parse(participant.playableElements) : [];
      joinState.set(stateKey, {
        pref: participant?.preferredElement || null,
        play: initialPlay
      });

      const prefSelect = new StringSelectMenuBuilder()
        .setCustomId(`join_pref_${raidId}`)
        .setPlaceholder('優先して参加したい属性 (任意)')
        .setMinValues(0)
        .setMaxValues(1)
        .addOptions(ELEMENTS.map(e => new StringSelectMenuOptionBuilder().setLabel(e.label).setValue(e.value)));

      const playSelect = new StringSelectMenuBuilder()
        .setCustomId(`join_play_${raidId}`)
        .setPlaceholder('参加できる属性 (複数可)')
        .setMinValues(1)
        .setMaxValues(6)
        .addOptions(ELEMENTS.map(e => new StringSelectMenuOptionBuilder().setLabel(e.label).setValue(e.value)));

      const submitBtn = new ButtonBuilder()
        .setCustomId(`join_submit_${raidId}`)
        .setLabel('確定する')
        .setStyle(ButtonStyle.Primary);

      const row1 = new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(prefSelect);
      const row2 = new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(playSelect);
      const row3 = new ActionRowBuilder<ButtonBuilder>().addComponents(submitBtn);

      await interaction.reply({
        content: '参加する属性を選択してください。\n上のドロップダウンで「優先したい属性」、下のドロップダウンで「参加可能なすべての属性」を選択してください。',
        components: [row1, row2, row3],
        ephemeral: true,
      });
    } else if (interaction.customId.startsWith('join_submit_')) {
      const raidId = interaction.customId.split('_')[2];
      const stateKey = `${interaction.user.id}_${raidId}`;
      const state = joinState.get(stateKey);

      if (!state || state.play.length === 0) {
        await interaction.reply({ content: '参加可能な属性が選択されていません。再度お試しください。', ephemeral: true });
        return;
      }

      const raid = await prisma.raid.findUnique({ where: { id: raidId } });
      if (!raid) return;

      const participant = await prisma.participant.findFirst({
        where: { raidId, userId: interaction.user.id }
      });

      if (participant) {
        await prisma.participant.update({
          where: { id: participant.id },
          data: {
            preferredElement: state.pref,
            playableElements: JSON.stringify(state.play),
            userName: interaction.user.username,
            avatarUrl: interaction.user.displayAvatarURL(),
          }
        });
      } else {
        await prisma.participant.create({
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
    } else if (interaction.customId.startsWith('raid_leave_')) {
      const raidId = interaction.customId.split('_')[2];
      
      const participant = await prisma.participant.findFirst({
        where: { raidId, userId: interaction.user.id }
      });

      if (participant) {
        await prisma.participant.delete({ where: { id: participant.id } });
        await updateRaidMessage(raidId, interaction.client);
        await interaction.reply({ content: '参加を辞退しました。', ephemeral: true });
      } else {
        await interaction.reply({ content: 'あなたは参加していません。', ephemeral: true });
      }
    }
  }
}

async function updateRaidMessage(raidId: string, client: any) {
  const raid = await prisma.raid.findUnique({
    where: { id: raidId },
    include: { participants: true }
  });
  if (!raid || !raid.messageId) return;

  const channel = await client.channels.fetch(raid.channelId).catch(() => null);
  if (!channel || !channel.isTextBased()) return;

  const message = await channel.messages.fetch(raid.messageId).catch(() => null);
  if (!message) return;

  const embed = buildRaidEmbed(raid, raid.participants);
  await message.edit({ embeds: [embed] });
}

function buildRaidEmbed(raid: any, participants: any[]) {
  const elementMap: Record<string, string> = {
    fire: '火', water: '水', earth: '土', wind: '風', light: '光', dark: '闇'
  };

  const participantList = participants.map(p => {
    const pref = p.preferredElement ? ` (優先: ${elementMap[p.preferredElement]})` : '';
    return `- ${p.userName}${pref}`;
  }).join('\n') || 'まだ誰も参加していません';

  return new EmbedBuilder()
    .setTitle(`【募集】${raid.name}`)
    .addFields(
      { name: '日時', value: raid.date },
      { name: 'メモ', value: raid.memo || 'なし' },
      { name: `参加者 (${participants.length}名)`, value: participantList }
    )
    .setColor('#ff9900');
}

function buildRaidComponents(raidId: string) {
  const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setCustomId(`raid_join_${raidId}`)
      .setLabel('参加 / 変更')
      .setStyle(ButtonStyle.Success),
    new ButtonBuilder()
      .setCustomId(`raid_leave_${raidId}`)
      .setLabel('辞退')
      .setStyle(ButtonStyle.Danger),
    new ButtonBuilder()
      .setLabel('参加状況を見る')
      .setStyle(ButtonStyle.Link)
      .setURL(`${process.env.WEB_URL || 'http://localhost:5173'}/raid/${raidId}`)
  );
  return [row];
}
