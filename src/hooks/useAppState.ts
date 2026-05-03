import { useState, useEffect, useCallback } from 'react';
import { storage } from '@/lib/storage';
import { AppState, UserSettings, UserProgress, WrongWord, StudySession, DailyGoal, CustomVocabulary } from '@/types';

export const useAppState = () => {
  const [state, setState] = useState<AppState>({
    progress: {
      totalWordsLearned: 0,
      totalWordsMastered: 0,
      currentStreak: 0,
      longestStreak: 0,
      totalStudyTime: 0,
      totalSessions: 0,
      averageWPM: 0,
      averageAccuracy: 0,
    },
    wrongWords: [],
    sessions: [],
    dailyGoals: [],
    settings: {
      autoPronounce: true,
      loopPronounce: false,
      pronounceType: 'us',
      dailyGoalWords: 20,
      dailyGoalTime: 30,
      showPhonetic: true,
      showMeaning: true,
      showExample: true,
      keyboardLayout: 'qwerty',
    },
    customVocabularies: [],
  });

  useEffect(() => {
    const storedState = storage.getState();
    setState(storedState);
  }, []);

  const updateSettings = useCallback((newSettings: Partial<UserSettings>) => {
    setState((prev) => {
      const updated = { ...prev, settings: { ...prev.settings, ...newSettings } };
      storage.updateSettings(newSettings);
      return updated;
    });
  }, []);

  const updateProgress = useCallback((newProgress: Partial<UserProgress>) => {
    setState((prev) => {
      const updated = { ...prev, progress: { ...prev.progress, ...newProgress } };
      storage.setProgress(newProgress);
      return updated;
    });
  }, []);

  const addWrongWord = useCallback((wordId: string, word: string) => {
    setState((prev) => {
      const existingIndex = prev.wrongWords.findIndex((w) => w.wordId === wordId);
      let updatedWrongWords: WrongWord[];

      if (existingIndex >= 0) {
        updatedWrongWords = prev.wrongWords.map((w, i) =>
          i === existingIndex
            ? { ...w, wrongCount: w.wrongCount + 1, lastWrongAt: new Date().toISOString() }
            : w
        );
      } else {
        updatedWrongWords = [
          ...prev.wrongWords,
          {
            wordId,
            word,
            wrongCount: 1,
            lastWrongAt: new Date().toISOString(),
            reviewCount: 0,
            reviewDueAt: null,
            masteryLevel: 0,
          },
        ];
      }

      storage.addWrongWord(wordId, word);
      return { ...prev, wrongWords: updatedWrongWords };
    });
  }, []);

  const removeWrongWord = useCallback((wordId: string) => {
    setState((prev) => {
      const updated = prev.wrongWords.filter((w) => w.wordId !== wordId);
      storage.removeWrongWord(wordId);
      return { ...prev, wrongWords: updated };
    });
  }, []);

  const addSession = useCallback((session: StudySession) => {
    setState((prev) => {
      const updated = { ...prev, sessions: [...prev.sessions, session] };
      storage.addSession(session);
      return updated;
    });
  }, []);

  const updateTodayGoal = useCallback((wordsLearned: number, timeSpent: number) => {
    setState((prev) => {
      const today = new Date().toISOString().split('T')[0];
      const index = prev.dailyGoals.findIndex((g) => g.date === today);

      if (index >= 0) {
        const updatedGoals = [...prev.dailyGoals];
        updatedGoals[index] = {
          ...updatedGoals[index],
          completedWords: updatedGoals[index].completedWords + wordsLearned,
          completedTime: updatedGoals[index].completedTime + timeSpent,
          isCompleted:
            updatedGoals[index].completedWords + wordsLearned >= updatedGoals[index].targetWords ||
            updatedGoals[index].completedTime + timeSpent >= updatedGoals[index].targetTime * 60,
        };
        storage.updateTodayGoal(wordsLearned, timeSpent);
        return { ...prev, dailyGoals: updatedGoals };
      }
      return prev;
    });
  }, []);

  const addCustomVocabulary = useCallback((vocab: CustomVocabulary) => {
    setState((prev) => {
      const updated = { ...prev, customVocabularies: [...prev.customVocabularies, vocab] };
      storage.addCustomVocabulary(vocab);
      return updated;
    });
  }, []);

  const deleteCustomVocabulary = useCallback((id: string) => {
    setState((prev) => {
      const updated = prev.customVocabularies.filter((v) => v.id !== id);
      storage.deleteCustomVocabulary(id);
      return { ...prev, customVocabularies: updated };
    });
  }, []);

  const updateWrongWordReview = useCallback((wordId: string, mastered: boolean) => {
    setState((prev) => {
      const index = prev.wrongWords.findIndex((w) => w.wordId === wordId);
      if (index >= 0) {
        const updatedWrongWords = [...prev.wrongWords];
        updatedWrongWords[index] = {
          ...updatedWrongWords[index],
          reviewCount: updatedWrongWords[index].reviewCount + 1,
        };

        if (mastered) {
          updatedWrongWords[index].masteryLevel += 1;
          if (updatedWrongWords[index].masteryLevel >= 3) {
            updatedWrongWords.splice(index, 1);
          } else {
            const nextReview = new Date();
            nextReview.setDate(
              nextReview.getDate() + Math.pow(2, updatedWrongWords[index].masteryLevel)
            );
            updatedWrongWords[index].reviewDueAt = nextReview.toISOString();
          }
        } else {
          updatedWrongWords[index].masteryLevel = 0;
          updatedWrongWords[index].reviewDueAt = null;
        }

        storage.updateWrongWordReview(wordId, mastered);
        return { ...prev, wrongWords: updatedWrongWords };
      }
      return prev;
    });
  }, []);

  return {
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
  };
};
