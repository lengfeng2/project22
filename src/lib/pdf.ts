import jsPDF from 'jspdf';
import { StudySession, WrongWord, UserProgress, DailyGoal } from '@/types';

export const generateStudyRecordPDF = (
  progress: UserProgress,
  sessions: StudySession[],
  dailyGoals: DailyGoal[]
): void => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  let y = margin;

  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('学习记录报告', pageWidth / 2, y, { align: 'center' });
  y += 10;

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`生成时间: ${new Date().toLocaleString('zh-CN')}`, pageWidth / 2, y, { align: 'center' });
  y += 20;

  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('一、学习统计', margin, y);
  y += 10;

  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  const stats = [
    `总学习单词数: ${progress.totalWordsLearned}`,
    `已掌握单词数: ${progress.totalWordsMastered}`,
    `当前连续打卡: ${progress.currentStreak} 天`,
    `最长连续打卡: ${progress.longestStreak} 天`,
    `总学习时长: ${Math.floor(progress.totalStudyTime / 60)} 分钟`,
    `总练习次数: ${progress.totalSessions} 次`,
    `平均打字速度: ${progress.averageWPM.toFixed(1)} WPM`,
    `平均正确率: ${progress.averageAccuracy.toFixed(1)}%`,
  ];

  stats.forEach((stat) => {
    doc.text(stat, margin + 5, y);
    y += 7;
  });
  y += 10;

  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('二、练习记录', margin, y);
  y += 10;

  if (sessions.length === 0) {
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.text('暂无练习记录', margin + 5, y);
    y += 10;
  } else {
    const recentSessions = sessions.slice(-20).reverse();
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text('日期', margin + 5, y);
    doc.text('词库类型', margin + 35, y);
    doc.text('单词数', margin + 65, y);
    doc.text('正确率', margin + 85, y);
    doc.text('速度(WPM)', margin + 105, y);
    doc.text('用时(秒)', margin + 130, y);
    y += 7;

    doc.setFont('helvetica', 'normal');
    recentSessions.forEach((session) => {
      if (y > 270) {
        doc.addPage();
        y = margin;
      }
      doc.text(session.date, margin + 5, y);
      doc.text(session.vocabularyType, margin + 35, y);
      doc.text(`${session.wordsCount}`, margin + 65, y);
      doc.text(`${session.accuracy.toFixed(1)}%`, margin + 85, y);
      doc.text(`${session.wpm.toFixed(1)}`, margin + 105, y);
      doc.text(`${session.duration}`, margin + 130, y);
      y += 6;
    });
  }

  y += 10;
  if (y > 260) {
    doc.addPage();
    y = margin;
  }

  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('三、每日目标完成情况', margin, y);
  y += 10;

  const recentGoals = dailyGoals.slice(-14).reverse();
  if (recentGoals.length === 0) {
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.text('暂无每日目标记录', margin + 5, y);
  } else {
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text('日期', margin + 5, y);
    doc.text('目标单词数', margin + 30, y);
    doc.text('完成单词数', margin + 55, y);
    doc.text('目标时长(分)', margin + 80, y);
    doc.text('完成时长(分)', margin + 105, y);
    doc.text('完成状态', margin + 135, y);
    y += 7;

    doc.setFont('helvetica', 'normal');
    recentGoals.forEach((goal) => {
      if (y > 270) {
        doc.addPage();
        y = margin;
      }
      doc.text(goal.date, margin + 5, y);
      doc.text(`${goal.targetWords}`, margin + 30, y);
      doc.text(`${goal.completedWords}`, margin + 55, y);
      doc.text(`${goal.targetTime}`, margin + 80, y);
      doc.text(`${Math.floor(goal.completedTime / 60)}`, margin + 105, y);
      doc.text(goal.isCompleted ? '已完成' : '未完成', margin + 135, y);
      y += 6;
    });
  }

  doc.save(`学习记录_${new Date().toISOString().split('T')[0]}.pdf`);
};

export const generateWrongWordsPDF = (wrongWords: WrongWord[]): void => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  let y = margin;

  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('错词本', pageWidth / 2, y, { align: 'center' });
  y += 10;

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`生成时间: ${new Date().toLocaleString('zh-CN')}`, pageWidth / 2, y, { align: 'center' });
  y += 5;
  doc.text(`共 ${wrongWords.length} 个错词`, pageWidth / 2, y, { align: 'center' });
  y += 15;

  if (wrongWords.length === 0) {
    doc.setFontSize(12);
    doc.text('恭喜！你还没有错词！继续保持！', pageWidth / 2, y, { align: 'center' });
  } else {
    wrongWords.forEach((item, index) => {
      if (y > 260) {
        doc.addPage();
        y = margin;
      }

      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text(`${index + 1}. ${item.word}`, margin, y);
      y += 8;

      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text(`错误次数: ${item.wrongCount}`, margin + 5, y);
      doc.text(`复习次数: ${item.reviewCount}`, margin + 40, y);
      doc.text(`掌握程度: ${'★'.repeat(item.masteryLevel)}${'☆'.repeat(3 - item.masteryLevel)}`, margin + 75, y);
      y += 6;
      doc.text(`最后错误时间: ${new Date(item.lastWrongAt).toLocaleString('zh-CN')}`, margin + 5, y);
      if (item.reviewDueAt) {
        y += 6;
        doc.text(`下次复习时间: ${new Date(item.reviewDueAt).toLocaleDateString('zh-CN')}`, margin + 5, y);
      }
      y += 12;

      doc.setDrawColor(200, 200, 200);
      doc.line(margin, y, pageWidth - margin, y);
      y += 8;
    });
  }

  doc.save(`错词本_${new Date().toISOString().split('T')[0]}.pdf`);
};
