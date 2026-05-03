'use client';

import { useState } from 'react';
import { useAppContext } from '@/context/AppContext';
import { Card, Badge } from '@/components/ui';
import { getDaysInMonth, getFirstDayOfMonth, formatDate, isToday } from '@/lib/utils';

export default function CalendarPage() {
  const { state } = useAppContext();
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = getDaysInMonth(year, month);
  const firstDayOfMonth = getFirstDayOfMonth(year, month);

  const monthNames = [
    '一月', '二月', '三月', '四月', '五月', '六月',
    '七月', '八月', '九月', '十月', '十一月', '十二月',
  ];

  const dayNames = ['日', '一', '二', '三', '四', '五', '六'];

  const goToPrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const getDayInfo = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const sessions = state.sessions.filter((s) => s.date === dateStr);
    const dailyGoal = state.dailyGoals.find((g) => g.date === dateStr);
    const hasSession = sessions.length > 0;
    const isGoalCompleted = dailyGoal?.isCompleted ?? false;
    const wordsLearned = sessions.reduce((sum, s) => sum + s.wordsCount, 0);

    return {
      dateStr,
      hasSession,
      isGoalCompleted,
      wordsLearned,
      sessionCount: sessions.length,
    };
  };

  const totalSessionsThisMonth = state.sessions.filter(
    (s) =>
      new Date(s.date).getFullYear() === year &&
      new Date(s.date).getMonth() === month
  ).length;

  const totalWordsThisMonth = state.sessions
    .filter(
      (s) =>
        new Date(s.date).getFullYear() === year &&
        new Date(s.date).getMonth() === month
    )
    .reduce((sum, s) => sum + s.wordsCount, 0);

  const daysWithSessionsThisMonth = new Set(
    state.sessions
      .filter(
        (s) =>
          new Date(s.date).getFullYear() === year &&
          new Date(s.date).getMonth() === month
      )
      .map((s) => s.date)
  ).size;

  const calendarDays = [];

  for (let i = 0; i < firstDayOfMonth; i++) {
    calendarDays.push(null);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    calendarDays.push(day);
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">学习日历</h1>
        <p className="text-gray-500">查看你的学习记录和打卡情况</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Card>
          <div className="text-center">
            <p className="text-4xl font-bold text-blue-600 mb-2">{totalSessionsThisMonth}</p>
            <p className="text-sm text-gray-500">本月练习次数</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-4xl font-bold text-green-600 mb-2">{totalWordsThisMonth}</p>
            <p className="text-sm text-gray-500">本月学习单词</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-4xl font-bold text-yellow-600 mb-2">{daysWithSessionsThisMonth}</p>
            <p className="text-sm text-gray-500">本月打卡天数</p>
          </div>
        </Card>
      </div>

      <Card>
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={goToPrevMonth}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <span className="text-xl">←</span>
          </button>
          <div className="flex items-center gap-4">
            <h2 className="text-2xl font-bold text-gray-800">
              {year}年 {monthNames[month]}
            </h2>
            <button
              onClick={goToToday}
              className="px-3 py-1 text-sm bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
            >
              今天
            </button>
          </div>
          <button
            onClick={goToNextMonth}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <span className="text-xl">→</span>
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 mb-2">
          {dayNames.map((day) => (
            <div
              key={day}
              className="text-center py-2 text-sm font-medium text-gray-500"
            >
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {calendarDays.map((day, index) => {
            if (day === null) {
              return (
                <div key={index} className="aspect-square" />
              );
            }

            const dayInfo = getDayInfo(day);
            const isTodayDate = isToday(dayInfo.dateStr);

            let bgClass = 'bg-gray-50';
            let borderClass = '';

            if (isTodayDate) {
              bgClass = 'bg-blue-100';
              borderClass = 'border-2 border-blue-500';
            } else if (dayInfo.isGoalCompleted) {
              bgClass = 'bg-green-100';
            } else if (dayInfo.hasSession) {
              bgClass = 'bg-yellow-100';
            }

            return (
              <div
                key={index}
                className={`aspect-square p-1 rounded-lg ${bgClass} ${borderClass} flex flex-col items-center justify-center cursor-pointer hover:shadow-md transition-all`}
              >
                <span
                  className={`text-sm font-medium ${
                    isTodayDate ? 'text-blue-700' : 'text-gray-700'
                  }`}
                >
                  {day}
                </span>
                {dayInfo.hasSession && (
                  <div className="mt-1">
                    {dayInfo.isGoalCompleted ? (
                      <Badge variant="success" className="text-xs px-1">
                        ✓
                      </Badge>
                    ) : (
                      <div className="flex gap-0.5">
                        {Array.from({ length: Math.min(dayInfo.sessionCount, 3) }).map(
                          (_, i) => (
                            <div
                              key={i}
                              className="w-1.5 h-1.5 rounded-full bg-yellow-500"
                            />
                          )
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-center gap-6 mt-6 pt-6 border-t border-gray-100">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-blue-100 border-2 border-blue-500" />
            <span className="text-sm text-gray-600">今天</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-green-100" />
            <span className="text-sm text-gray-600">完成目标</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-yellow-100" />
            <span className="text-sm text-gray-600">有练习记录</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-gray-50" />
            <span className="text-sm text-gray-600">无记录</span>
          </div>
        </div>
      </Card>

      {state.progress.currentStreak > 0 && (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card title="连续打卡">
            <div className="text-center py-4">
              <p className="text-6xl mb-4">🔥</p>
              <p className="text-4xl font-bold text-orange-600 mb-2">
                {state.progress.currentStreak} 天
              </p>
              <p className="text-gray-500">
                当前连续打卡天数 (最长 {state.progress.longestStreak} 天)
              </p>
            </div>
          </Card>

          <Card title="近期打卡">
            <div className="flex items-center justify-center gap-2 py-4">
              {Array.from({ length: 7 }).map((_, index) => {
                const date = new Date();
                date.setDate(date.getDate() - (6 - index));
                const dateStr = formatDate(date);
                const hasSession = state.sessions.some((s) => s.date === dateStr);
                const isTodayDate = isToday(dateStr);

                return (
                  <div
                    key={index}
                    className={`flex flex-col items-center gap-1 p-2 rounded-lg ${
                      isTodayDate ? 'bg-blue-50' : ''
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium ${
                        hasSession
                          ? 'bg-green-500 text-white'
                          : 'bg-gray-200 text-gray-400'
                      }`}
                    >
                      {hasSession ? '✓' : date.getDate()}
                    </div>
                    <span className="text-xs text-gray-500">
                      {['日', '一', '二', '三', '四', '五', '六'][date.getDay()]}
                    </span>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
