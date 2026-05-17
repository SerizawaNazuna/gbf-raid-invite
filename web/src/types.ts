export type ElementType = 'fire' | 'water' | 'earth' | 'wind' | 'light' | 'dark';

export interface Participant {
  id: string;
  raidId: string;
  userId: string;
  userName: string;
  avatarUrl: string;
  preferredElement: ElementType | null;
  playableElements: string; // JSON array of ElementType
}

export interface Raid {
  id: string;
  name: string;
  date: string;
  memo: string;
  channelId: string;
  messageId: string | null;
  participants: Participant[];
}
