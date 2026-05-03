export const formatTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

export const calculateWPM = (
  correctCharacters: number,
  timeInMinutes: number
): number => {
  if (timeInMinutes === 0) return 0;
  return Math.round(correctCharacters / 5 / timeInMinutes);
};

export const calculateAccuracy = (
  correctCount: number,
  totalCount: number
): number => {
  if (totalCount === 0) return 100;
  return Math.round((correctCount / totalCount) * 100 * 10) / 10;
};

export const getDaysInMonth = (year: number, month: number): number => {
  return new Date(year, month + 1, 0).getDate();
};

export const getFirstDayOfMonth = (year: number, month: number): number => {
  return new Date(year, month, 1).getDay();
};

export const formatDate = (date: Date): string => {
  return date.toISOString().split('T')[0];
};

export const isToday = (dateStr: string): boolean => {
  return dateStr === formatDate(new Date());
};

export const isSameDay = (date1: Date, date2: Date): boolean => {
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
};

export const getRelativeTimeString = (dateStr: string): string => {
  const date = new Date(dateStr);
  const now = new Date();
  const diff = now.getTime() - date.getTime();

  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return '刚刚';
  if (minutes < 60) return `${minutes}分钟前`;
  if (hours < 24) return `${hours}小时前`;
  if (days < 7) return `${days}天前`;
  if (days < 30) return `${Math.floor(days / 7)}周前`;
  if (days < 365) return `${Math.floor(days / 30)}个月前`;
  return `${Math.floor(days / 365)}年前`;
};

export const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
};

export const shuffleArray = <T>(array: T[]): T[] => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

export const getKeyboardKeyClass = (key: string, isActive: boolean, isError: boolean): string => {
  const baseClass = 'transition-all duration-100 rounded';
  
  if (isError) {
    return `${baseClass} bg-red-500 text-white`;
  }
  
  if (isActive) {
    return `${baseClass} bg-blue-500 text-white`;
  }
  
  return `${baseClass} bg-gray-200 text-gray-800`;
};
