export type ScreenId = 'dashboard' | 'generator' | 'stories' | 'collection';

export type StoryPlatform = 'Facebook' | 'TikTok' | 'Instagram' | 'WhatsApp';

export type StoryLanguage = 'Bahasa Melayu' | 'English' | 'Manglish';

export type StoryTone = 'Friendly' | 'Professional' | 'Funny' | 'Emotional' | 'Urgent' | 'Premium';

export type StoryStyle =
  | 'Problem to Solution'
  | 'Emotional Storytelling'
  | 'Lifestyle Story'
  | 'Before & After'
  | 'Customer POV'
  | 'Soft Selling'
  | 'Hard Selling'
  | 'Curiosity Hook'
  | 'Viral Marketing Story'
  | 'Educational Story';

export interface StructuredStoryParts {
  headline: string;
  hook: string;
  development: string;
  intro: string;
  benefits: string;
  emotion: string;
  cta: string;
}

export interface GeneratedStory extends StructuredStoryParts {
  id: string;
  productId?: string;
  productName: string;
  platform: StoryPlatform;
  style: StoryStyle;
  tone: StoryTone;
  language: StoryLanguage;
  createdAt: string;
  saved?: boolean;
}

export interface SavedProduct {
  id: string;
  name: string;
  category: string;
  categoryValue: string;
  description: string;
  features: string;
  benefits: string;
  targetAudience: string;
  sellingPrice?: string;
  specialOffer?: string;
  image?: string;
  icon: 'bolt' | 'spa' | 'laptop_mac' | 'inventory_2';
  storyCount: number;
}

export interface HistoryEntry {
  id: string;
  title: string;
  timeLabel: string;
  subtitle: string;
  dotColor: 'gold' | 'navy' | 'muted';
}

export interface GeneratorFormState {
  productName: string;
  category: string;
  description: string;
  features: string;
  benefits: string;
  targetAudience: string;
  sellingPrice: string;
  specialOffer: string;
  style: StoryStyle;
  count: 3 | 5 | 10;
  language: StoryLanguage;
  tone: StoryTone;
  platform: StoryPlatform;
}
