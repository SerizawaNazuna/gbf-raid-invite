import type { Meta, StoryObj } from '@storybook/react';
import { RaidBoard } from './RaidBoard';
import type { Raid } from '../types';
import '../index.css';

const meta: Meta<typeof RaidBoard> = {
  title: 'Pages/RaidBoard',
  component: RaidBoard,
  parameters: {
    layout: 'fullscreen',
  },
};

export default meta;
type Story = StoryObj<typeof RaidBoard>;

const baseRaid: Raid = {
  id: 'test-raid-id',
  name: 'スーパーアルティメットバハムート',
  date: '本日 22:00〜',
  memo: '主は光でいきます。全属性募集！',
  channelId: 'ch1',
  messageId: 'msg1',
  participants: []
};

export const Empty: Story = {
  args: {
    initialRaid: {
      ...baseRaid,
      participants: []
    }
  }
};

export const FullAssigned: Story = {
  args: {
    initialRaid: {
      ...baseRaid,
      participants: [
        {
          id: 'p1', raidId: 'test-raid-id', userId: 'u1', userName: 'User Fire',
          avatarUrl: 'https://cdn.discordapp.com/embed/avatars/0.png',
          preferredElement: 'fire', playableElements: '["fire"]'
        },
        {
          id: 'p2', raidId: 'test-raid-id', userId: 'u2', userName: 'User Water',
          avatarUrl: 'https://cdn.discordapp.com/embed/avatars/1.png',
          preferredElement: 'water', playableElements: '["water"]'
        },
        {
          id: 'p3', raidId: 'test-raid-id', userId: 'u3', userName: 'User Earth',
          avatarUrl: 'https://cdn.discordapp.com/embed/avatars/2.png',
          preferredElement: 'earth', playableElements: '["earth"]'
        },
        {
          id: 'p4', raidId: 'test-raid-id', userId: 'u4', userName: 'User Wind',
          avatarUrl: 'https://cdn.discordapp.com/embed/avatars/3.png',
          preferredElement: 'wind', playableElements: '["wind"]'
        },
        {
          id: 'p5', raidId: 'test-raid-id', userId: 'u5', userName: 'User Light',
          avatarUrl: 'https://cdn.discordapp.com/embed/avatars/4.png',
          preferredElement: 'light', playableElements: '["light"]'
        },
        {
          id: 'p6', raidId: 'test-raid-id', userId: 'u6', userName: 'User Dark',
          avatarUrl: 'https://cdn.discordapp.com/embed/avatars/5.png',
          preferredElement: 'dark', playableElements: '["dark"]'
        },
      ]
    }
  }
};

export const MixedUnassigned: Story = {
  args: {
    initialRaid: {
      ...baseRaid,
      participants: [
        {
          id: 'p1', raidId: 'test-raid-id', userId: 'u1', userName: 'Flex Player',
          avatarUrl: 'https://cdn.discordapp.com/embed/avatars/0.png',
          preferredElement: null, playableElements: '["fire", "water", "earth", "wind", "light", "dark"]'
        },
        {
          id: 'p2', raidId: 'test-raid-id', userId: 'u2', userName: 'Light/Dark Main',
          avatarUrl: 'https://cdn.discordapp.com/embed/avatars/1.png',
          preferredElement: null, playableElements: '["light", "dark"]'
        },
        {
          id: 'p3', raidId: 'test-raid-id', userId: 'u3', userName: 'Only Fire',
          avatarUrl: 'https://cdn.discordapp.com/embed/avatars/2.png',
          preferredElement: 'fire', playableElements: '["fire"]'
        }
      ]
    }
  }
};
