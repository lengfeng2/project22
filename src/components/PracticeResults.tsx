import { PracticeStats } from '@/hooks/usePractice';
import { Button, Card, ProgressBar, Badge } from '@/components/ui';
import { formatTime } from '@/lib/utils';

interface PracticeResultsProps {
  stats: PracticeStats;
  wordResults: {
    wordId: string;
    word: string;
    isCorrect: boolean;
    timeSpent: number;
  }[];
  onRestart: () => void;
  onGoHome: () => void;
}

export function PracticeResults({
  stats,
  wordResults,
  onRestart,
  onGoHome,
}: PracticeResultsProps) {
  const getPerformanceMessage = () => {
    const accuracy = stats.accuracy;
    const wpm = stats.wpm;

    if (accuracy >= 95 && wpm >= 40) {
      return { text: '🌟 太棒了！你是打字大师！', color: 'text-green-600' };
    }
    if (accuracy >= 90 && wpm >= 30) {
      return { text: '🎉 做得很好！继续保持！', color: 'text-blue-600' };
    }
    if (accuracy >= 80) {
      return { text: '💪 不错的开始，继续练习！', color: 'text-yellow-600' };
    }
    return { text: '📚 加油，多练习会更好！', color: 'text-gray-600' };
  };

  const performance = getPerformanceMessage();

  return (
    <div className="max-w-4xl mx-auto">
      <Card>
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-800 mb-2">练习完成！</h2>
          <p className={`text-lg ${performance.color}`}>{performance.text}</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-blue-50 rounded-xl p-4 text-center">
            <p className="text-sm text-gray-500 mb-1">打字速度</p>
            <p className="text-3xl font-bold text-blue-600">{stats.wpm}</p>
            <p className="text-xs text-gray-400">WPM (每分钟单词数)</p>
          </div>
          <div className="bg-green-50 rounded-xl p-4 text-center">
            <p className="text-sm text-gray-500 mb-1">正确率</p>
            <p className="text-3xl font-bold text-green-600">{stats.accuracy}%</p>
          </div>
          <div className="bg-yellow-50 rounded-xl p-4 text-center">
            <p className="text-sm text-gray-500 mb-1">用时</p>
            <p className="text-3xl font-bold text-yellow-600">{formatTime(stats.duration)}</p>
          </div>
          <div className="bg-purple-50 rounded-xl p-4 text-center">
            <p className="text-sm text-gray-500 mb-1">最高连续正确</p>
            <p className="text-3xl font-bold text-purple-600">{stats.maxConsecutiveCorrect}</p>
          </div>
        </div>

        <div className="space-y-4 mb-8">
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-gray-600">单词完成率</span>
              <span className="font-medium">{stats.correctCount}/{stats.totalWords}</span>
            </div>
            <ProgressBar
              value={stats.correctCount}
              max={stats.totalWords}
              color={stats.accuracy >= 80 ? 'green' : 'blue'}
            />
          </div>
        </div>

        {wordResults.length > 0 && (
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">详细结果</h3>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-2 max-h-48 overflow-y-auto">
              {wordResults.map((result, index) => (
                <div
                  key={index}
                  className={`p-2 rounded-lg text-center text-sm ${
                    result.isCorrect
                      ? 'bg-green-50 border border-green-200'
                      : 'bg-red-50 border border-red-200'
                  }`}
                >
                  <p className={`font-mono font-medium ${result.isCorrect ? 'text-green-700' : 'text-red-700'}`}>
                    {result.word}
                  </p>
                  <p className="text-xs text-gray-500">{result.timeSpent}秒</p>
                  <Badge variant={result.isCorrect ? 'success' : 'error'}>
                    {result.isCorrect ? '✓' : '✗'}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex justify-center gap-4">
          <Button onClick={onRestart} size="lg">
            🔄 再来一次
          </Button>
          <Button variant="outline" onClick={onGoHome} size="lg">
            🏠 返回首页
          </Button>
        </div>
      </Card>
    </div>
  );
}
