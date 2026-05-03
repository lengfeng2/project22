'use client';

import { useState } from 'react';
import { useAppContext } from '@/context/AppContext';
import { Card, StatCard, Button, ProgressBar, Badge } from '@/components/ui';
import { formatTime, formatDate } from '@/lib/utils';
import {
  generateStudyRecordPDF,
  generateWrongWordsPDF,
  exportStudyRecordAsTablePDF,
  exportWrongWordsAsTablePDF,
} from '@/lib/pdf';
import { VocabularyType } from '@/types';

export default function StatsPage() {
  const { state } = useAppContext();
  const [exportMenuOpen, setExportMenuOpen] = useState(false);

  const vocabularyIcons: Record<VocabularyType, string> = {
    [VocabularyType.CET4]: '📚',
    [VocabularyType.CET6]: '📖',
    [VocabularyType.POSTGRADUATE]: '🎓',
    [VocabularyType.TOEFL]: '🌍',
    [VocabularyType.IELTS]: '✈️',
    [VocabularyType.CUSTOM]: '📝',
  };

  const totalWords = state.sessions.reduce((sum, s) => sum + s.wordsCount, 0);
  const totalCorrect = state.sessions.reduce((sum, s) => sum + s.correctCount, 0);
  const avgWPM =
    state.sessions.length > 0
      ? state.sessions.reduce((sum, s) => sum + s.wpm, 0) / state.sessions.length
      : 0;
  const avgAccuracy =
    state.sessions.length > 0
      ? state.sessions.reduce((sum, s) => sum + s.accuracy, 0) / state.sessions.length
      : 0;

  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    return formatDate(date);
  });

  const dailyStats = last7Days.map((date) => {
    const sessions = state.sessions.filter((s) => s.date === date);
    return {
      date,
      sessions: sessions.length,
      words: sessions.reduce((sum, s) => sum + s.wordsCount, 0),
      avgWPM:
        sessions.length > 0
          ? sessions.reduce((sum, s) => sum + s.wpm, 0) / sessions.length
          : 0,
    };
  });

  const maxWords = Math.max(...dailyStats.map((d) => d.words), 1);

  const handleExportStudyRecord = () => {
    generateStudyRecordPDF(state.progress, state.sessions, state.dailyGoals);
  };

  const handleExportWrongWords = () => {
    generateWrongWordsPDF(state.wrongWords);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">学习统计</h1>
          <p className="text-gray-500">查看你的学习进度和统计数据</p>
        </div>
        <div className="flex gap-3">
          <div className="relative">
            <Button
              variant="outline"
              onClick={() => setExportMenuOpen(!exportMenuOpen)}
            >
              📄 导出数据
            </Button>
            {exportMenuOpen && (
              <>
                <div
                  className="fixed inset-0"
                  onClick={() => setExportMenuOpen(false)}
                />
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-lg border border-gray-200 z-50 overflow-hidden">
                  <div className="p-3 border-b border-gray-100">
                    <p className="text-sm font-medium text-gray-700 mb-1">导出选项</p>
                    <p className="text-xs text-gray-500">选择要导出的数据类型</p>
                  </div>
                  
                  <div className="p-2">
                    <p className="text-xs font-medium text-gray-500 px-2 py-1 mb-1">学习记录</p>
                    <button
                      onClick={() => {
                        generateStudyRecordPDF(state.progress, state.sessions, state.dailyGoals);
                        setExportMenuOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2">
                        <span>📋</span>
                        <span className="text-sm">JSON 格式（推荐）</span>
                      </div>
                      <Badge variant="info" size="sm">
                        支持中文
                      </Badge>
                    </button>
                    <button
                      onClick={() => {
                        exportStudyRecordAsTablePDF(state.progress, state.sessions);
                        setExportMenuOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2">
                        <span>📊</span>
                        <span className="text-sm">PDF 表格</span>
                      </div>
                      <Badge variant="default" size="sm">
                        英文
                      </Badge>
                    </button>
                  </div>
                  
                  <div className="p-2 border-t border-gray-100">
                    <p className="text-xs font-medium text-gray-500 px-2 py-1 mb-1">错词本</p>
                    <button
                      onClick={() => {
                        generateWrongWordsPDF(state.wrongWords);
                        setExportMenuOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2">
                        <span>📋</span>
                        <span className="text-sm">JSON 格式（推荐）</span>
                      </div>
                      <Badge variant="info" size="sm">
                        支持中文
                      </Badge>
                    </button>
                    <button
                      onClick={() => {
                        exportWrongWordsAsTablePDF(state.wrongWords);
                        setExportMenuOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2">
                        <span>�</span>
                        <span className="text-sm">PDF 表格</span>
                      </div>
                      <Badge variant="default" size="sm">
                        英文
                      </Badge>
                    </button>
                  </div>
                  
                  <div className="p-3 border-t border-gray-100 bg-gray-50">
                    <p className="text-xs text-gray-500">
                      💡 如需完整中文 PDF，可按 <kbd className="px-1 bg-gray-200 rounded text-xs">Ctrl+P</kbd> 打印页面
                    </p>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          title="总练习单词数"
          value={totalWords}
          icon="📝"
          color="blue"
        />
        <StatCard
          title="平均正确率"
          value={`${avgAccuracy.toFixed(1)}%`}
          icon="✅"
          color="green"
        />
        <StatCard
          title="平均打字速度"
          value={`${avgWPM.toFixed(0)} WPM`}
          icon="⚡"
          color="blue"
        />
        <StatCard
          title="总练习次数"
          value={state.sessions.length}
          icon="📚"
          color="yellow"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <Card title="整体进度">
          <div className="space-y-6">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-600">单词掌握进度</span>
                <span className="font-medium">
                  {state.progress.totalWordsMastered} / {state.progress.totalWordsLearned}
                </span>
              </div>
              <ProgressBar
                value={state.progress.totalWordsMastered}
                max={state.progress.totalWordsLearned || 1}
                color="green"
              />
            </div>
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-600">连续打卡</span>
                <span className="font-medium">
                  {state.progress.currentStreak} 天 (最长 {state.progress.longestStreak} 天)
                </span>
              </div>
              <ProgressBar
                value={state.progress.currentStreak}
                max={Math.max(state.progress.longestStreak, 1)}
                color="red"
              />
            </div>
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-600">总学习时长</span>
                <span className="font-medium">{formatTime(state.progress.totalStudyTime)}</span>
              </div>
            </div>
          </div>
        </Card>

        <Card title="近7天学习趋势">
          <div className="h-48 flex items-end gap-2">
            {dailyStats.map((day, index) => {
              const height = day.words > 0 ? Math.max((day.words / maxWords) * 100, 5) : 0;
              return (
                <div key={index} className="flex-1 flex flex-col items-center">
                  <div className="text-xs text-gray-500 mb-1">
                    {day.words > 0 ? day.words : ''}
                  </div>
                  <div
                    className={`w-full rounded-t transition-all ${
                      day.words > 0 ? 'bg-blue-500' : 'bg-gray-200'
                    }`}
                    style={{ height: `${height}%`, minHeight: day.words > 0 ? '20px' : '4px' }}
                  />
                  <div className="text-xs text-gray-500 mt-1">
                    {new Date(day.date).getMonth() + 1}/{new Date(day.date).getDate()}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-4 text-center text-sm text-gray-500">
            近7天共学习 {dailyStats.reduce((sum, d) => sum + d.words, 0)} 个单词
          </div>
        </Card>
      </div>

      <Card
        title="练习历史"
        headerAction={
          <span className="text-sm text-gray-500">
            共 {state.sessions.length} 次练习
          </span>
        }
      >
        {state.sessions.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-4xl mb-4">📝</p>
            <p className="text-gray-500">还没有练习记录，快去开始练习吧！</p>
          </div>
        ) : (
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {[...state.sessions].reverse().slice(0, 20).map((session) => (
              <div
                key={session.id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                    {vocabularyIcons[session.vocabularyType]}
                  </div>
                  <div>
                    <p className="font-medium text-gray-800 uppercase">
                      {session.vocabularyType}
                    </p>
                    <p className="text-sm text-gray-500">{session.date}</p>
                  </div>
                </div>
                <div className="flex items-center gap-6 text-sm">
                  <div className="text-center">
                    <p className="text-gray-500">单词</p>
                    <p className="font-semibold text-gray-800">
                      {session.correctCount}/{session.wordsCount}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-gray-500">正确率</p>
                    <p
                      className={`font-semibold ${
                        session.accuracy >= 80 ? 'text-green-600' : 'text-yellow-600'
                      }`}
                    >
                      {session.accuracy.toFixed(1)}%
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-gray-500">速度</p>
                    <p className="font-semibold text-gray-800">{session.wpm.toFixed(0)} WPM</p>
                  </div>
                  <div className="text-center">
                    <p className="text-gray-500">用时</p>
                    <p className="font-semibold text-gray-800">{session.duration}s</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
