'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAppContext } from '@/context/AppContext';
import { usePractice } from '@/hooks/usePractice';
import { vocabularies } from '@/data/vocabularies';
import { VocabularyType, Word, StudySession } from '@/types';
import { Card, Button, Badge } from '@/components/ui';
import { Keyboard } from '@/components/Keyboard';
import { WordDisplay } from '@/components/WordDisplay';
import { PracticeResults } from '@/components/PracticeResults';
import { speakWord, startLoopSpeak, stopLoopSpeak } from '@/lib/speech';
import { formatTime, generateId, formatDate } from '@/lib/utils';

export default function PracticePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { state, addWrongWord, addSession, updateProgress, updateTodayGoal } = useAppContext();

  const [selectedVocabType, setSelectedVocabType] = useState<VocabularyType>(VocabularyType.CET4);
  const [selectedWords, setSelectedWords] = useState<Word[]>([]);
  const [wordCount, setWordCount] = useState(10);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    const typeParam = searchParams.get('type');
    if (typeParam && Object.values(VocabularyType).includes(typeParam as VocabularyType)) {
      setSelectedVocabType(typeParam as VocabularyType);
    }
  }, [searchParams]);

  useEffect(() => {
    const vocabulary = vocabularies.find((v) => v.type === selectedVocabType);
    if (vocabulary) {
      const words = vocabulary.words.slice(0, Math.min(wordCount, vocabulary.words.length));
      setSelectedWords(words);
    }
  }, [selectedVocabType, wordCount]);

  const {
    state: practiceState,
    inputRef,
    startPractice,
    handleInputChange,
    resetPractice,
    getStats,
    getInputFeedback,
    getKeyboardFeedback,
  } = usePractice(selectedWords, state.settings, selectedVocabType);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (timerRunning) {
      interval = setInterval(() => {
        setElapsedTime((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timerRunning]);

  const handleStart = useCallback(() => {
    startPractice();
    setElapsedTime(0);
    setTimerRunning(true);
  }, [startPractice]);

  const handleSpeak = useCallback(() => {
    if (practiceState.currentWord) {
      if (state.settings.loopPronounce) {
        startLoopSpeak(practiceState.currentWord.word, state.settings);
      } else {
        speakWord(practiceState.currentWord.word, state.settings);
      }
    }
  }, [practiceState.currentWord, state.settings]);

  const handleComplete = useCallback(() => {
    setTimerRunning(false);
    stopLoopSpeak();

    const stats = getStats();

    const wrongWords = practiceState.wordResults.filter((w) => !w.isCorrect);
    wrongWords.forEach((w) => {
      addWrongWord(w.wordId, w.word);
    });

    const session: StudySession = {
      id: generateId(),
      date: formatDate(new Date()),
      vocabularyType: selectedVocabType,
      wordsCount: stats.totalWords,
      correctCount: stats.correctCount,
      wrongCount: stats.wrongCount,
      wpm: stats.wpm,
      accuracy: stats.accuracy,
      duration: stats.duration,
      words: practiceState.wordResults,
    };
    addSession(session);

    const currentProgress = state.progress;
    const totalSessions = currentProgress.totalSessions + 1;
    const newAverageWPM =
      (currentProgress.averageWPM * currentProgress.totalSessions + stats.wpm) / totalSessions;
    const newAverageAccuracy =
      (currentProgress.averageAccuracy * currentProgress.totalSessions + stats.accuracy) / totalSessions;

    updateProgress({
      totalWordsLearned: currentProgress.totalWordsLearned + stats.correctCount,
      totalWordsMastered:
        currentProgress.totalWordsMastered +
        practiceState.wordResults.filter((w) => w.isCorrect).length,
      totalStudyTime: currentProgress.totalStudyTime + stats.duration,
      totalSessions,
      averageWPM: newAverageWPM,
      averageAccuracy: newAverageAccuracy,
    });

    updateTodayGoal(stats.correctCount, stats.duration);
  }, [
    practiceState.wordResults,
    getStats,
    addWrongWord,
    addSession,
    selectedVocabType,
    state.progress,
    updateProgress,
    updateTodayGoal,
  ]);

  useEffect(() => {
    if (practiceState.isComplete && practiceState.wordResults.length > 0) {
      handleComplete();
    }
  }, [practiceState.isComplete, practiceState.wordResults.length, handleComplete]);

  const vocabularyIcons: Record<VocabularyType, string> = {
    [VocabularyType.CET4]: '📚',
    [VocabularyType.CET6]: '📖',
    [VocabularyType.POSTGRADUATE]: '🎓',
    [VocabularyType.TOEFL]: '🌍',
    [VocabularyType.IELTS]: '✈️',
    [VocabularyType.CUSTOM]: '📝',
  };

  const inputFeedback = getInputFeedback();
  const keyboardFeedback = getKeyboardFeedback();
  const currentStats = getStats();

  if (practiceState.isComplete) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <PracticeResults
          stats={currentStats}
          wordResults={practiceState.wordResults}
          onRestart={() => {
            resetPractice();
            setElapsedTime(0);
            setTimerRunning(false);
          }}
          onGoHome={() => router.push('/')}
        />
      </div>
    );
  }

  if (!practiceState.isPlaying) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Card title="选择练习设置">
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">选择词库</label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {vocabularies.map((vocab) => (
                  <button
                    key={vocab.id}
                    onClick={() => setSelectedVocabType(vocab.type)}
                    className={`p-4 rounded-xl border-2 transition-all text-left ${
                      selectedVocabType === vocab.type
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{vocabularyIcons[vocab.type]}</span>
                      <div>
                        <p className="font-medium text-gray-800">{vocab.name}</p>
                        <p className="text-xs text-gray-500">{vocab.words.length} 词</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                练习单词数: {wordCount}
              </label>
              <input
                type="range"
                min="5"
                max="50"
                step="5"
                value={wordCount}
                onChange={(e) => setWordCount(Number(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>5</span>
                <span>25</span>
                <span>50</span>
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="text-sm font-medium text-gray-700 mb-3">当前设置</h4>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="flex items-center gap-2">
                  <span>🔊 发音:</span>
                  <Badge variant={state.settings.autoPronounce ? 'info' : 'default'}>
                    {state.settings.autoPronounce ? '自动' : '手动'}
                  </Badge>
                </div>
                <div className="flex items-center gap-2">
                  <span>🇺🇸 发音类型:</span>
                  <Badge variant="info">
                    {state.settings.pronounceType === 'us' ? '美音' : '英音'}
                  </Badge>
                </div>
                <div className="flex items-center gap-2">
                  <span>📝 目标单词:</span>
                  <Badge variant="info">{state.settings.dailyGoalWords}</Badge>
                </div>
                <div className="flex items-center gap-2">
                  <span>⏱️ 目标时长:</span>
                  <Badge variant="info">{state.settings.dailyGoalTime}分钟</Badge>
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-3">
                💡 可以在设置页面调整这些选项
              </p>
            </div>

            <Button onClick={handleStart} size="lg" className="w-full">
              🚀 开始练习
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <span className="text-gray-500">进度:</span>
              <span className="font-bold text-blue-600">
                {practiceState.currentWordIndex + 1} / {selectedWords.length}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-gray-500">⏱️</span>
              <span className="font-bold text-gray-800">{formatTime(elapsedTime)}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-gray-500">🔥</span>
              <span className="font-bold text-orange-600">
                {practiceState.consecutiveCorrect} 连击
              </span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-gray-500">速度:</span>
              <span className="font-bold text-green-600">{currentStats.wpm} WPM</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-gray-500">正确率:</span>
              <span className="font-bold text-blue-600">{currentStats.accuracy}%</span>
            </div>
          </div>
        </div>
        <div className="mt-3 w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{
              width: `${((practiceState.currentWordIndex + 1) / selectedWords.length) * 100}%`,
            }}
          />
        </div>
      </div>

      <Card className="mb-6">
        {practiceState.currentWord && (
          <WordDisplay
            word={practiceState.currentWord}
            userInput={practiceState.userInput}
            feedback={inputFeedback}
            showPhonetic={state.settings.showPhonetic}
            showMeaning={state.settings.showMeaning}
            showExample={state.settings.showExample}
            pronounceType={state.settings.pronounceType}
            onSpeak={handleSpeak}
          />
        )}
      </Card>

      <div className="mb-6">
        <input
          ref={inputRef}
          type="text"
          value={practiceState.userInput}
          onChange={(e) => handleInputChange(e.target.value)}
          placeholder="输入单词..."
          className="w-full text-2xl font-mono text-center border-2 border-gray-200 rounded-xl p-4 focus:border-blue-500 focus:outline-none transition-colors"
          autoFocus
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
        />
      </div>

      <div className="mb-6">
        <Keyboard
          feedback={keyboardFeedback}
          layout={state.settings.keyboardLayout}
        />
      </div>

      <div className="flex justify-center gap-4">
        <Button variant="outline" onClick={handleSpeak}>
          🔊 重复发音
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            stopLoopSpeak();
            router.push('/');
          }}
        >
          ❌ 放弃练习
        </Button>
      </div>
    </div>
  );
}
