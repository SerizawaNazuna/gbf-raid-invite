import { SlashCommandBuilder, ChatInputCommandInteraction, ActionRowBuilder, StringSelectMenuBuilder, StringSelectMenuOptionBuilder } from 'discord.js';

export const data = new SlashCommandBuilder()
  .setName('raid')
  .setDescription('新しいマルチバトルの募集を作成します');

const RAIDS = [
  { label: 'ヴェルサシア', value: 'ヴェルサシア' },
  { label: '天元', value: '天元' },
  { label: 'ルシゼロ', value: 'ルシゼロ' },
];

export async function execute(interaction: ChatInputCommandInteraction) {
  const select = new StringSelectMenuBuilder()
    .setCustomId('raid_select_for_create')
    .setPlaceholder('募集するマルチバトルを選択してください')
    .addOptions(
      RAIDS.map(raid =>
        new StringSelectMenuOptionBuilder()
          .setLabel(raid.label)
          .setValue(raid.value)
      )
    );

  const row = new ActionRowBuilder<StringSelectMenuBuilder>()
    .addComponents(select);

  await interaction.reply({
    content: '募集するマルチバトルを選択してください:',
    components: [row],
    ephemeral: true, // Only the user executing the command sees this
  });
}
