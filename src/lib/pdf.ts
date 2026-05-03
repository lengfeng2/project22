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
      backgroundColor: '#ffffff',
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

const generateTablePDF = (
  title: string,
  headers: string[],
  rows: string[][],
  filename: string
) => {
  const pdf = new jsPDF();
  const pageWidth = pdf.internal.pageSize.getWidth();
  const margin = 20;
  let y = margin;

  pdf.setFontSize(18);
  pdf.setFont('helvetica', 'bold');
  pdf.text(title, pageWidth / 2, y, { align: 'center' });
  y += 15;

  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'normal');
  pdf.text(
    `Generated: ${new Date().toLocaleString('zh-CN')}`,
    pageWidth / 2,
    y,
    { align: 'center' }
  );
  y += 15;

  const colWidth = (pageWidth - margin * 2) / headers.length;
  let x = margin;

  pdf.setFontSize(11);
  pdf.setFont('helvetica', 'bold');
  headers.forEach((header, i) => {
    pdf.text(header, x + colWidth * i + 2, y);
  });
  y += 7;

  pdf.setDrawColor(200, 200, 200);
  pdf.line(margin, y - 3, pageWidth - margin, y - 3);
  y += 5;

  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'normal');

  rows.forEach((row, rowIndex) => {
    if (y > 270) {
      pdf.addPage();
      y = margin;
    }
    x = margin;
    row.forEach((cell, colIndex) => {
      const text = cell || '';
      const lines = pdf.splitTextToSize(text, colWidth - 4);
      pdf.text(lines, x + colWidth * colIndex + 2, y);
    });
    y += 7;
  });

  pdf.save(`${filename}_${formatDate(new Date())}.pdf`);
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
    recentSessions: sessions.slice(-50).reverse().map((s) => ({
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

  alert('导出成功！数据已保存为 JSON 格式（支持中文）。\n\n若需要 PDF 格式，请：\n1. 在统计页面按 Ctrl+P 打印\n2. 选择"保存为 PDF"');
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

  alert('导出成功！数据已保存为 JSON 格式（支持中文）。\n\n若需要 PDF 格式，请：\n1. 在错词本页面按 Ctrl+P 打印\n2. 选择"保存为 PDF"');
};

export const exportStudyRecordAsTablePDF = (
  progress: UserProgress,
  sessions: StudySession[]
): void => {
  const headers = ['日期', '词库类型', '单词数', '正确率', '速度(WPM)', '用时(秒)'];
  const rows = sessions.slice(-30).reverse().map((s) => [
    s.date,
    s.vocabularyType,
    `${s.correctCount}/${s.wordsCount}`,
    `${s.accuracy.toFixed(1)}%`,
    s.wpm.toFixed(0),
    s.duration.toString(),
  ]);

  if (rows.length === 0) {
    rows.push(['暂无记录', '', '', '', '', '']);
  }

  generateTablePDF('Study Record', headers, rows, '学习记录');
};

export const exportWrongWordsAsTablePDF = (wrongWords: WrongWord[]): void => {
  const headers = ['单词', '错误次数', '复习次数', '掌握程度', '最后错误时间'];
  const rows = wrongWords.slice(0, 50).map((w) => [
    w.word,
    w.wrongCount.toString(),
    w.reviewCount.toString(),
    '★'.repeat(w.masteryLevel) + '☆'.repeat(3 - w.masteryLevel),
    new Date(w.lastWrongAt).toLocaleString('zh-CN'),
  ]);

  if (rows.length === 0) {
    rows.push(['暂无错词', '', '', '', '']);
  }

  generateTablePDF('Wrong Words', headers, rows, '错词本');
};
