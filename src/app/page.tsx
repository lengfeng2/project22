'use client';

import { useAppContext } from '@/context/AppContext';
import { Card, StatCard, Button, ProgressBar, Badge } from '@/components/ui';
import { vocabularies, getVocabularyByType } from '@/data/vocabularies';
import { VocabularyType, Vocabulary } from '@/types';
import { useRouter } from 'next/navigation';
import { formatDate } from '@/lib/utils';
import { useEffect, useState } from 'react';

export default function HomePage() {
  const { state } = useAppContext();
  const router = useRouter();
  const [todayGoal, setTodayGoal] = useState({
    targetWords: 20,
    completedWords: 0,
    targetTime: 30,
    completedTime: 0,
    isCompleted: false,
  });

  useEffect(() => {
    const today = formatDate(new Date());
    const goal = state.dailyGoals.find((g) => g.date === today);
    if (goal) {
      setTodayGoal(goal);
    } else {
      setTodayGoal({
        targetWords: state.settings.dailyGoalWords,
        completedWords: 0,
        targetTime: state.settings.dailyGoalTime,
        completedTime: 0,
        isCompleted: false,
      });
    }
  }, [state.dailyGoals, state.settings]);

  const handleQuickStart = (type: VocabularyType) => {
    router.push(`/practice?type=${type}`);
  };

  const vocabularyIcons: Record<VocabularyType, string> = {
    [VocabularyType.CET4]: '📚',
    [VocabularyType.CET6]: '📖',
    [VocabularyType.POSTGRADUATE]: '🎓',
    [VocabularyType.TOEFL]: '🌍',
    [VocabularyType.IELTS]: '✈️',
    [VocabularyType.CUSTOM]: '📝',
  };

  const recentSessions = [...state.sessions].slice(-3).reverse();
  const dueReviews = state.wrongWords.filter((w) => {
    if (!w.reviewDueAt) return true;
    return new Date(w.reviewDueAt) <= new Date();
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">欢迎回来！</h1>
        <p className="text-gray-500">
          {todayGoal.isCompleted
            ? '🎉 太棒了！你已完成今日目标'
            : `还剩 ${todayGoal.targetWords - todayGoal.completedWords} 个单词需要练习`}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          title="今日单词"
          value={`${todayGoal.completedWords}/${todayGoal.targetWords}`}
          icon="📝"
          color="blue"
        />
        <StatCard
          title="连续打卡"
          value={`${state.progress.currentStreak} 天`}
          icon="🔥"
          color={state.progress.currentStreak >= 7 ? 'red' : 'yellow'}
        />
        <StatCard
          title="总学习单词"
          value={state.progress.totalWordsLearned}
          icon="📚"
          color="green"
        />
        <StatCard
          title="错词数"
          value={state.wrongWords.length}
          icon={state.wrongWords.length > 0 ? '⚠️' : '✅'}
          color={state.wrongWords.length > 0 ? 'yellow' : 'green'}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <Card title="今日目标" className="lg:col-span-2">
          <div className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">单词进度</span>
                {todayGoal.isCompleted && <Badge variant="success">已完成</Badge>}
              </div>
              <ProgressBar
                value={todayGoal.completedWords}
                max={todayGoal.targetWords}
                color={todayGoal.isCompleted ? 'green' : 'blue'}
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">学习时长（分钟）</span>
              </div>
              <ProgressBar
                value={Math.floor(todayGoal.completedTime / 60)}
                max={todayGoal.targetTime}
                color="yellow"
              />
            </div>
            <div className="flex gap-3">
              <Button onClick={() => router.push('/practice')} size="lg">
                🚀 开始练习
              </Button>
              {dueReviews.length > 0 && (
                <Button variant="outline" size="lg" onClick={() => router.push('/wrong-words')}>
                  🔄 复习错词 ({dueReviews.length})
                </Button>
              )}
            </div>
          </div>
        </Card>

        <Card title="学习统计">
          <div className="space-y-4">
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-gray-600">平均打字速度</span>
              <span className="font-semibold text-gray-800">{state.progress.averageWPM.toFixed(1)} WPM</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-gray-600">平均正确率</span>
              <span className="font-semibold text-gray-800">{state.progress.averageAccuracy.toFixed(1)}%</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-gray-600">最长连续打卡</span>
              <span className="font-semibold text-gray-800">{state.progress.longestStreak} 天</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-gray-600">总练习次数</span>
              <span className="font-semibold text-gray-800">{state.progress.totalSessions} 次</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-gray-600">已掌握单词</span>
              <span className="font-semibold text-gray-800">{state.progress.totalWordsMastered}</span>
            </div>
          </div>
        </Card>
      </div>

      <Card
        title="推荐词库"
        headerAction={
          <Button variant="ghost" size="sm" onClick={() => router.push('/practice')}>
            查看全部 →
          </Button>
        }
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {vocabularies.map((vocab) => (
            <div
              key={vocab.id}
              className="border-2 border-gray-200 rounded-xl p-4 hover:border-blue-500 hover:shadow-md transition-all cursor-pointer group"
              onClick={() => handleQuickStart(vocab.type)}
            >
              <div className="text-3xl mb-3 group-hover:scale-110 transition-transform">
                {vocabularyIcons[vocab.type]}
              </div>
              <h4 className="font-semibold text-gray-800 mb-1">{vocab.name}</h4>
              <p className="text-sm text-gray-500 mb-3">{vocab.description}</p>
              <div className="flex items-center justify-between">
                <Badge variant="info">{vocab.words.length} 词</Badge>
                <span className="text-blue-600 text-sm font-medium">开始 →</span>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {recentSessions.length > 0 && (
        <Card title="最近练习" className="mt-6">
          <div className="space-y-3">
            {recentSessions.map((session) => (
              <div
                key={session.id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                    {vocabularyIcons[session.vocabularyType]}
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">{session.vocabularyType.toUpperCase()}</p>
                    <p className="text-sm text-gray-500">{session.date}</p>
                  </div>
                </div>
                <div className="flex items-center gap-6 text-sm">
                  <div className="text-center">
                    <p className="text-gray-500">单词数</p>
                    <p className="font-semibold text-gray-800">{session.wordsCount}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-gray-500">正确率</p>
                    <p className="font-semibold text-green-600">{session.accuracy.toFixed(1)}%</p>
                  </div>
                  <div className="text-center">
                    <p className="text-gray-500">速度</p>
                    <p className="font-semibold text-gray-800">{session.wpm.toFixed(0)} WPM</p>
                  </div>
                  <div className="text-center">
                    <p className="text-gray-500">用时</p>
                    <p className="font-semibold text-gray-800">{session.duration}秒</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
