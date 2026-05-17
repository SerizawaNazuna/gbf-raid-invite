import { SlashCommandBuilder, ChatInputCommandInteraction, ActionRowBuilder, StringSelectMenuBuilder, StringSelectMenuOptionBuilder } from 'discord.js';

export const data = new SlashCommandBuilder()
  .setName('raid')
  .setDescription('新しいマルチバトルの募集を作成します');

const RAIDS = [
  { label: 'スーパーアルティメットバハムート', value: 'スパバハ' },
  { label: '天元たる多神教', value: '天元' },
  { label: 'ルシファー・ゼロ', value: 'ルシゼロ' },
  { label: '極致の証（その他）', value: 'その他' }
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
