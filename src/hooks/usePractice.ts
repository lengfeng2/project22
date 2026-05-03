import { useState, useCallback, useRef, useEffect } from 'react';
import { Word, VocabularyType } from '@/types';
import { calculateWPM, calculateAccuracy, formatTime, generateId, shuffleArray } from '@/lib/utils';
import { speakWord, stopLoopSpeak } from '@/lib/speech';
import { UserSettings } from '@/types';

export interface PracticeState {
  currentWordIndex: number;
  currentWord: Word | null;
  userInput: string;
  isComplete: boolean;
  startTime: number | null;
  endTime: number | null;
  wordStartTime: number | null;
  correctCount: number;
  wrongCount: number;
  consecutiveCorrect: number;
  maxConsecutiveCorrect: number;
  totalCharacters: number;
  correctCharacters: number;
  wordResults: {
    wordId: string;
    word: string;
    isCorrect: boolean;
    timeSpent: number;
  }[];
  isPlaying: boolean;
}

export interface PracticeStats {
  totalWords: number;
  correctCount: number;
  wrongCount: number;
  wpm: number;
  accuracy: number;
  duration: number;
  consecutiveCorrect: number;
  maxConsecutiveCorrect: number;
}

export const usePractice = (words: Word[], settings: UserSettings, vocabularyType: VocabularyType) => {
  const [practiceWords, setPracticeWords] = useState<Word[]>([]);
  const [state, setState] = useState<PracticeState>({
    currentWordIndex: -1,
    currentWord: null,
    userInput: '',
    isComplete: false,
    startTime: null,
    endTime: null,
    wordStartTime: null,
    correctCount: 0,
    wrongCount: 0,
    consecutiveCorrect: 0,
    maxConsecutiveCorrect: 0,
    totalCharacters: 0,
    correctCharacters: 0,
    wordResults: [],
    isPlaying: false,
  });

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const shuffled = shuffleArray([...words]);
    setPracticeWords(shuffled);
  }, [words]);

  const startPractice = useCallback(() => {
    if (practiceWords.length === 0) return;

    const firstWord = practiceWords[0];
    const now = Date.now();

    setState({
      currentWordIndex: 0,
      currentWord: firstWord,
      userInput: '',
      isComplete: false,
      startTime: now,
      endTime: null,
      wordStartTime: now,
      correctCount: 0,
      wrongCount: 0,
      consecutiveCorrect: 0,
      maxConsecutiveCorrect: 0,
      totalCharacters: 0,
      correctCharacters: 0,
      wordResults: [],
      isPlaying: true,
    });

    if (settings.autoPronounce && firstWord) {
      setTimeout(() => speakWord(firstWord.word, settings), 100);
    }

    setTimeout(() => inputRef.current?.focus(), 100);
  }, [practiceWords, settings]);

  const nextWord = useCallback(
    (isCorrect: boolean, timeSpent: number) => {
      const currentIndex = state.currentWordIndex;
      const nextIndex = currentIndex + 1;

      if (nextIndex >= practiceWords.length) {
        const duration = state.startTime ? Math.floor((Date.now() - state.startTime) / 1000) : 0;

        setState((prev) => ({
          ...prev,
          isComplete: true,
          endTime: Date.now(),
          isPlaying: false,
          wordResults: [
            ...prev.wordResults,
            {
              wordId: prev.currentWord?.id || '',
              word: prev.currentWord?.word || '',
              isCorrect,
              timeSpent,
            },
          ],
        }));

        stopLoopSpeak();
        return;
      }

      const nextWord = practiceWords[nextIndex];
      const now = Date.now();

      setState((prev) => {
        const newConsecutive = isCorrect ? prev.consecutiveCorrect + 1 : 0;
        return {
          ...prev,
          currentWordIndex: nextIndex,
          currentWord: nextWord,
          userInput: '',
          wordStartTime: now,
          correctCount: isCorrect ? prev.correctCount + 1 : prev.correctCount,
          wrongCount: isCorrect ? prev.wrongCount : prev.wrongCount + 1,
          consecutiveCorrect: newConsecutive,
          maxConsecutiveCorrect: Math.max(prev.maxConsecutiveCorrect, newConsecutive),
          wordResults: [
            ...prev.wordResults,
            {
              wordId: prev.currentWord?.id || '',
              word: prev.currentWord?.word || '',
              isCorrect,
              timeSpent,
            },
          ],
        };
      });

      if (settings.autoPronounce && nextWord) {
        setTimeout(() => speakWord(nextWord.word, settings), 100);
      }
    },
    [state.currentWordIndex, state.startTime, practiceWords, settings]
  );

  const [inputError, setInputError] = useState(false);

  const handleInputChange = useCallback(
    (input: string) => {
      if (!state.currentWord || state.isComplete) return;

      const targetWord = state.currentWord.word;

      const filteredInput = input.replace(/[^a-zA-Z]/g, '');
      
      if (filteredInput.length < input.length) {
        setInputError(true);
        setTimeout(() => setInputError(false), 1000);
      }

      if (filteredInput.length > targetWord.length) {
        return;
      }

      const currentInput = filteredInput;

      setState((prev) => ({
        ...prev,
        userInput: currentInput,
      }));

      if (currentInput.length === targetWord.length) {
        const isCorrect = currentInput === targetWord;
        const timeSpent = state.wordStartTime ? Math.floor((Date.now() - state.wordStartTime) / 1000) : 0;

        if (!isCorrect) {
          setState((prev) => ({
            ...prev,
            totalCharacters: prev.totalCharacters + targetWord.length,
          }));
        } else {
          setState((prev) => ({
            ...prev,
            totalCharacters: prev.totalCharacters + targetWord.length,
            correctCharacters: prev.correctCharacters + targetWord.length,
          }));
        }

        nextWord(isCorrect, timeSpent);
      }
    },
    [state.currentWord, state.wordStartTime, state.isComplete, nextWord]
  );

  const resetPractice = useCallback(() => {
    const shuffled = shuffleArray([...words]);
    setPracticeWords(shuffled);
    setState({
      currentWordIndex: -1,
      currentWord: null,
      userInput: '',
      isComplete: false,
      startTime: null,
      endTime: null,
      wordStartTime: null,
      correctCount: 0,
      wrongCount: 0,
      consecutiveCorrect: 0,
      maxConsecutiveCorrect: 0,
      totalCharacters: 0,
      correctCharacters: 0,
      wordResults: [],
      isPlaying: false,
    });
    stopLoopSpeak();
  }, [words]);

  const getStats = useCallback((): PracticeStats => {
    const duration =
      state.startTime && state.endTime
        ? Math.floor((state.endTime - state.startTime) / 1000)
        : state.startTime
        ? Math.floor((Date.now() - state.startTime) / 1000)
        : 0;

    const wpm = calculateWPM(state.correctCharacters, duration / 60);
    const accuracy = calculateAccuracy(state.correctCount, state.correctCount + state.wrongCount);

    return {
      totalWords: practiceWords.length,
      correctCount: state.correctCount,
      wrongCount: state.wrongCount,
      wpm,
      accuracy,
      duration,
      consecutiveCorrect: state.consecutiveCorrect,
      maxConsecutiveCorrect: state.maxConsecutiveCorrect,
    };
  }, [state, practiceWords.length]);

  const getInputFeedback = useCallback(() => {
    if (!state.currentWord) return [];

    const targetWord = state.currentWord.word;
    const userInput = state.userInput;

    return targetWord.split('').map((char, index) => {
      if (index >= userInput.length) {
        return { char, status: 'pending' as const };
      }
      const typedChar = userInput[index];
      return {
        char: typedChar,
        status: typedChar === char ? ('correct' as const) : ('wrong' as const),
      };
    });
  }, [state.currentWord, state.userInput]);

  const getKeyboardFeedback = useCallback(() => {
    if (!state.currentWord) return {};

    const targetWord = state.currentWord.word;
    const userInput = state.userInput;

    const feedback: Record<string, 'correct' | 'wrong' | 'active'> = {};

    if (userInput.length < targetWord.length) {
      const nextChar = targetWord[userInput.length];
      if (nextChar) {
        feedback[nextChar.toLowerCase()] = 'active';
      }
    }

    for (let i = 0; i < userInput.length; i++) {
      const typedChar = userInput[i];
      const targetChar = targetWord[i];
      
      if (!typedChar || !targetChar) continue;
      
      const typedLower = typedChar.toLowerCase();
      const targetLower = targetChar.toLowerCase();
      
      if (typedLower !== targetLower) {
        feedback[typedLower] = 'wrong';
      } else if (!(typedLower in feedback) || feedback[typedLower] !== 'wrong') {
        feedback[typedLower] = 'correct';
      }
    }

    return feedback;
  }, [state.currentWord, state.userInput]);

  return {
    state,
    practiceWords,
    inputRef,
    startPractice,
    handleInputChange,
    resetPractice,
    getStats,
    getInputFeedback,
    getKeyboardFeedback,
    inputError,
  };
};
