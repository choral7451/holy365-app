export interface User {
  id: string;
  name: string;
  email: string | null;
  provider: string;
  iconImageUrl: string | null;
  locale: 'ko' | 'en';
  createdAt: string;
}

export interface Tokens {
  accessToken: string;
  refreshToken: string;
}

export interface Verse {
  verse: number;
  text: string;
}

export interface ChapterState {
  versionCode: string;
  book: number;
  chapter: number;
  verseCount: number;
  passes: number;
  inPass: number;
  counts: { verse: number; count: number }[];
}

export interface ChapterProgress {
  chapter: number;
  verseCount: number;
  passes: number;
  inPass: number;
}

export interface BookProgress {
  book: number;
  verseCount: number;
  passes: number;
  doneForRound: number;
  completedChapters: number;
  chapters: ChapterProgress[];
}

export interface VersionSummary {
  code: string;
  totalVerses: number;
  completedRounds: number;
  currentRoundVerses: number;
  typedVerses: number;
  last: { book: number; chapter: number; verse: number; at: string | null } | null;
}

export interface Summary {
  versions: VersionSummary[];
  totals: { verses: number; chars: number; seconds: number; activeDays: number };
  streak: { current: number; longest: number };
  today: { verses: number; chars: number; seconds: number };
}

export interface CalendarDay {
  day: string;
  verses: number;
}
