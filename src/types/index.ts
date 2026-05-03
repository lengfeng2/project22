export interface Word {
  id: string;
  word: string;
  phonetic: {
    uk: string;
    us: string;
  };
  meanings: {
    partOfSpeech: string;
    definition: string;
  }[];
  examples: {
    en: string;
    zh: string;
  }[];
}

export enum VocabularyType {
  CET4 = 'cet4',
  CET6 = 'cet6',
  POSTGRADUATE = 'postgraduate',
  TOEFL = 'toefl',
  IELTS = 'ielts',
  CUSTOM = 'custom',
}

export interface Vocabulary {
  id: string;
  type: VocabularyType;
  name: string;
  description: string;
  wordCount: number;
  words: Word[];
}

export interface UserProgress {
  totalWordsLearned: number;
  totalWordsMastered: number;
  currentStreak: number;
  longestStreak: number;
  totalStudyTime: number;
  totalSessions: number;
  averageWPM: number;
  averageAccuracy: number;
}

export interface WrongWord {
  wordId: string;
  word: string;
  wrongCount: number;
  lastWrongAt: string;
  reviewCount: number;
  reviewDueAt: string | null;
  masteryLevel: number;
}

export interface StudySession {
  id: string;
  date: string;
  vocabularyType: VocabularyType;
  wordsCount: number;
  correctCount: number;
  wrongCount: number;
  wpm: number;
  accuracy: number;
  duration: number;
  words: {
    wordId: string;
    word: string;
    isCorrect: boolean;
    timeSpent: number;
  }[];
}

export interface DailyGoal {
  date: string;
  targetWords: number;
  completedWords: number;
  targetTime: number;
  completedTime: number;
  isCompleted: boolean;
}

export interface UserSettings {
  autoPronounce: boolean;
  loopPronounce: boolean;
  pronounceType: 'uk' | 'us';
  dailyGoalWords: number;
  dailyGoalTime: number;
  showPhonetic: boolean;
  showMeaning: boolean;
  showExample: boolean;
  keyboardLayout: 'qwerty' | 'dvorak' | 'colemak';
}

export interface StudyCalendarDay {
  date: string;
  hasSession: boolean;
  sessionCount: number;
  wordsLearned: number;
  isGoalCompleted: boolean;
}

export interface CustomVocabulary {
  id: string;
  name: string;
  createdAt: string;
  words: Word[];
}

export interface AppState {
  progress: UserProgress;
  wrongWords: WrongWord[];
  sessions: StudySession[];
  dailyGoals: DailyGoal[];
  settings: UserSettings;
  customVocabularies: CustomVocabulary[];
}
