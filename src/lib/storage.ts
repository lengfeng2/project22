import {
  AppState,
  UserProgress,
  WrongWord,
  StudySession,
  DailyGoal,
  UserSettings,
  CustomVocabulary,
} from '@/types';

const STORAGE_KEY = 'typing_master_app_state';

const defaultProgress: UserProgress = {
  totalWordsLearned: 0,
  totalWordsMastered: 0,
  currentStreak: 0,
  longestStreak: 0,
  totalStudyTime: 0,
  totalSessions: 0,
  averageWPM: 0,
  averageAccuracy: 0,
};

const defaultSettings: UserSettings = {
  autoPronounce: true,
  loopPronounce: false,
  pronounceType: 'us',
  dailyGoalWords: 20,
  dailyGoalTime: 30,
  showPhonetic: true,
  showMeaning: true,
  showExample: true,
  keyboardLayout: 'qwerty',
};

const getDefaultState = (): AppState => ({
  progress: { ...defaultProgress },
  wrongWords: [],
  sessions: [],
  dailyGoals: [],
  settings: { ...defaultSettings },
  customVocabularies: [],
});

export const storage = {
  getState: (): AppState => {
    if (typeof window === 'undefined') {
      return getDefaultState();
    }
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (error) {
      console.error('Failed to get state from localStorage:', error);
    }
    return getDefaultState();
  },

  setState: (state: AppState): void => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.error('Failed to save state to localStorage:', error);
    }
  },

  getProgress: (): UserProgress => {
    return storage.getState().progress;
  },

  setProgress: (progress: Partial<UserProgress>): void => {
    const state = storage.getState();
    state.progress = { ...state.progress, ...progress };
    storage.setState(state);
  },

  getWrongWords: (): WrongWord[] => {
    return storage.getState().wrongWords;
  },

  addWrongWord: (wordId: string, word: string): void => {
    const state = storage.getState();
    const existingIndex = state.wrongWords.findIndex((w) => w.wordId === wordId);

    if (existingIndex >= 0) {
      state.wrongWords[existingIndex].wrongCount += 1;
      state.wrongWords[existingIndex].lastWrongAt = new Date().toISOString();
    } else {
      state.wrongWords.push({
        wordId,
        word,
        wrongCount: 1,
        lastWrongAt: new Date().toISOString(),
        reviewCount: 0,
        reviewDueAt: null,
        masteryLevel: 0,
      });
    }
    storage.setState(state);
  },

  removeWrongWord: (wordId: string): void => {
    const state = storage.getState();
    state.wrongWords = state.wrongWords.filter((w) => w.wordId !== wordId);
    storage.setState(state);
  },

  updateWrongWordReview: (wordId: string, mastered: boolean): void => {
    const state = storage.getState();
    const index = state.wrongWords.findIndex((w) => w.wordId === wordId);

    if (index >= 0) {
      state.wrongWords[index].reviewCount += 1;
      if (mastered) {
        state.wrongWords[index].masteryLevel += 1;
        if (state.wrongWords[index].masteryLevel >= 3) {
          state.wrongWords.splice(index, 1);
        } else {
          const nextReview = new Date();
          nextReview.setDate(nextReview.getDate() + Math.pow(2, state.wrongWords[index].masteryLevel));
          state.wrongWords[index].reviewDueAt = nextReview.toISOString();
        }
      } else {
        state.wrongWords[index].masteryLevel = 0;
        state.wrongWords[index].reviewDueAt = null;
      }
      storage.setState(state);
    }
  },

  getSessions: (): StudySession[] => {
    return storage.getState().sessions;
  },

  addSession: (session: StudySession): void => {
    const state = storage.getState();
    state.sessions.push(session);
    storage.setState(state);
  },

  getSessionsByDate: (date: string): StudySession[] => {
    return storage.getSessions().filter((s) => s.date === date);
  },

  getDailyGoals: (): DailyGoal[] => {
    return storage.getState().dailyGoals;
  },

  getTodayGoal: (): DailyGoal => {
    const today = new Date().toISOString().split('T')[0];
    const state = storage.getState();
    const existing = state.dailyGoals.find((g) => g.date === today);

    if (existing) {
      return existing;
    }

    const newGoal: DailyGoal = {
      date: today,
      targetWords: state.settings.dailyGoalWords,
      completedWords: 0,
      targetTime: state.settings.dailyGoalTime,
      completedTime: 0,
      isCompleted: false,
    };

    state.dailyGoals.push(newGoal);
    storage.setState(state);
    return newGoal;
  },

  updateTodayGoal: (wordsLearned: number, timeSpent: number): void => {
    const today = new Date().toISOString().split('T')[0];
    const state = storage.getState();
    const index = state.dailyGoals.findIndex((g) => g.date === today);

    if (index >= 0) {
      state.dailyGoals[index].completedWords += wordsLearned;
      state.dailyGoals[index].completedTime += timeSpent;
      state.dailyGoals[index].isCompleted =
        state.dailyGoals[index].completedWords >= state.dailyGoals[index].targetWords ||
        state.dailyGoals[index].completedTime >= state.dailyGoals[index].targetTime;
      storage.setState(state);
    }
  },

  getSettings: (): UserSettings => {
    return storage.getState().settings;
  },

  updateSettings: (settings: Partial<UserSettings>): void => {
    const state = storage.getState();
    state.settings = { ...state.settings, ...settings };
    storage.setState(state);
  },

  getCustomVocabularies: (): CustomVocabulary[] => {
    return storage.getState().customVocabularies;
  },

  addCustomVocabulary: (vocab: CustomVocabulary): void => {
    const state = storage.getState();
    state.customVocabularies.push(vocab);
    storage.setState(state);
  },

  updateCustomVocabulary: (id: string, vocab: Partial<CustomVocabulary>): void => {
    const state = storage.getState();
    const index = state.customVocabularies.findIndex((v) => v.id === id);
    if (index >= 0) {
      state.customVocabularies[index] = { ...state.customVocabularies[index], ...vocab };
      storage.setState(state);
    }
  },

  deleteCustomVocabulary: (id: string): void => {
    const state = storage.getState();
    state.customVocabularies = state.customVocabularies.filter((v) => v.id !== id);
    storage.setState(state);
  },

  getStreak: (): { current: number; longest: number } => {
    const progress = storage.getProgress();
    return {
      current: progress.currentStreak,
      longest: progress.longestStreak,
    };
  },

  updateStreak: (): void => {
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    const state = storage.getState();

    const hasSessionToday = state.sessions.some((s) => s.date === today);
    const hasSessionYesterday = state.sessions.some((s) => s.date === yesterday);

    if (hasSessionToday) {
      return;
    }

    if (hasSessionYesterday) {
      state.progress.currentStreak += 1;
      if (state.progress.currentStreak > state.progress.longestStreak) {
        state.progress.longestStreak = state.progress.currentStreak;
      }
    } else {
      state.progress.currentStreak = 1;
    }

    storage.setState(state);
  },
};
