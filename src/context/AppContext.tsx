'use client';

import React, { createContext, useContext, ReactNode, useEffect, useState } from 'react';
import { useAppState } from '@/hooks/useAppState';
import { AppState, UserSettings, UserProgress, WrongWord, StudySession, DailyGoal, CustomVocabulary } from '@/types';

interface AppContextType {
  state: AppState;
  updateSettings: (settings: Partial<UserSettings>) => void;
  updateProgress: (progress: Partial<UserProgress>) => void;
  addWrongWord: (wordId: string, word: string) => void;
  removeWrongWord: (wordId: string) => void;
  updateWrongWordReview: (wordId: string, mastered: boolean) => void;
  addSession: (session: StudySession) => void;
  updateTodayGoal: (wordsLearned: number, timeSpent: number) => void;
  addCustomVocabulary: (vocab: CustomVocabulary) => void;
  deleteCustomVocabulary: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const {
    state,
    updateSettings,
    updateProgress,
    addWrongWord,
    removeWrongWord,
    updateWrongWordReview,
    addSession,
    updateTodayGoal,
    addCustomVocabulary,
    deleteCustomVocabulary,
  } = useAppState();

  return (
    <AppContext.Provider
      value={{
        state,
        updateSettings,
        updateProgress,
        addWrongWord,
        removeWrongWord,
        updateWrongWordReview,
        addSession,
        updateTodayGoal,
        addCustomVocabulary,
        deleteCustomVocabulary,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
}
