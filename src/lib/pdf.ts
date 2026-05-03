import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { StudySession, WrongWord, UserProgress, DailyGoal } from '@/types';
import { formatTime, formatDate } from '@/lib/utils';

export const exportAsJSON = (data: unknown, filename: string) => {
  const jsonString = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}_${formatDate(new Date())}.json`;
  link.click();
  URL.revokeObjectURL(url);
};

export const exportElementAsPDF = async (
  elementId: string,
  filename: string
): Promise<void> => {
  const element = document.getElementById(elementId);
  if (!element) {
    throw new Error(`Element with id ${elementId} not found`);
  }

  try {
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      logging: false,
    });

    const imgData = canvas.toDataURL('image/png');
    const imgWidth = 210;
    const pageHeight = 297;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    let heightLeft = imgHeight;
    let position = 0;

    const pdf = new jsPDF('p', 'mm', 'a4');
    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;

    while (heightLeft >= 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
    }

    pdf.save(`${filename}_${formatDate(new Date())}.pdf`);
  } catch (error) {
    console.error('Failed to export PDF:', error);
    throw error;
  }
};

export const generateStudyRecordPDF = (
  progress: UserProgress,
  sessions: StudySession[],
  dailyGoals: DailyGoal[]
): void => {
  const totalWords = sessions.reduce((sum, s) => sum + s.wordsCount, 0);
  const avgWPM = sessions.length > 0
    ? sessions.reduce((sum, s) => sum + s.wpm, 0) / sessions.length
    : 0;
  const avgAccuracy = sessions.length > 0
    ? sessions.reduce((sum, s) => sum + s.accuracy, 0) / sessions.length
    : 0;

  const record = {
    exportTime: new Date().toISOString(),
    summary: {
      totalWordsLearned: progress.totalWordsLearned,
      totalWordsMastered: progress.totalWordsMastered,
      currentStreak: progress.currentStreak,
      longestStreak: progress.longestStreak,
      totalStudyTime: progress.totalStudyTime,
      totalSessions: progress.totalSessions,
      averageWPM: avgWPM,
      averageAccuracy: avgAccuracy,
    },
    recentSessions: sessions.slice(-20).reverse().map((s) => ({
      date: s.date,
      vocabularyType: s.vocabularyType,
      wordsCount: s.wordsCount,
      correctCount: s.correctCount,
      wrongCount: s.wrongCount,
      wpm: s.wpm,
      accuracy: s.accuracy,
      duration: s.duration,
    })),
    dailyGoals: dailyGoals.slice(-30).reverse(),
  };

  exportAsJSON(record, '学习记录');
};

export const generateWrongWordsPDF = (wrongWords: WrongWord[]): void => {
  const exportData = {
    exportTime: new Date().toISOString(),
    totalWrongWords: wrongWords.length,
    wrongWords: wrongWords.map((w) => ({
      word: w.word,
      wrongCount: w.wrongCount,
      lastWrongAt: w.lastWrongAt,
      reviewCount: w.reviewCount,
      reviewDueAt: w.reviewDueAt,
      masteryLevel: w.masteryLevel,
    })),
  };

  exportAsJSON(exportData, '错词本');
};

export const generateSimplePDF = (
  title: string,
  content: string,
  filename: string
): void => {
  const pdf = new jsPDF();
  const pageWidth = pdf.internal.pageSize.getWidth();
  const margin = 20;

  pdf.setFontSize(16);
  pdf.setFont('helvetica', 'bold');
  pdf.text(title, pageWidth / 2, margin, { align: 'center' });

  pdf.setFontSize(11);
  pdf.setFont('helvetica', 'normal');

  const lines = content.split('\n');
  let y = margin + 15;
  const lineHeight = 7;

  lines.forEach((line) => {
    if (y > 280) {
      pdf.addPage();
      y = margin;
    }
    pdf.text(line, margin, y);
    y += lineHeight;
  });

  pdf.save(`${filename}_${formatDate(new Date())}.pdf`);
};
