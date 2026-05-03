import { Word } from '@/types';

interface WordDisplayProps {
  word: Word;
  userInput: string;
  feedback: Array<{ char: string; status: 'correct' | 'wrong' | 'pending' }>;
  showPhonetic: boolean;
  showMeaning: boolean;
  showExample: boolean;
  pronounceType: 'uk' | 'us';
  onSpeak: () => void;
}

export function WordDisplay({
  word,
  userInput,
  feedback,
  showPhonetic,
  showMeaning,
  showExample,
  pronounceType,
  onSpeak,
}: WordDisplayProps) {
  return (
    <div className="text-center">
      <div className="mb-6 flex justify-center items-center gap-4 min-h-[80px]">
        {feedback.map((item, index) => {
          let statusClass = 'word-char pending';
          if (item.status === 'correct') statusClass = 'word-char correct';
          if (item.status === 'wrong') statusClass = 'word-char wrong';

          return (
            <span key={index} className={statusClass}>
              {item.char}
            </span>
          );
        })}
        {userInput.length === 0 && (
          <span className="word-char pending opacity-50">
            输入单词...
          </span>
        )}
      </div>

      {showPhonetic && (
        <div className="flex justify-center items-center gap-4 mb-4">
          <button
            onClick={onSpeak}
            className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
          >
            <span className="text-xl">🔊</span>
            <span className="text-sm">
              {pronounceType === 'uk' ? '英音' : '美音'}
            </span>
            <span className="text-xs text-gray-500">
              {pronounceType === 'uk' ? word.phonetic.uk : word.phonetic.us}
            </span>
          </button>
        </div>
      )}

      {showMeaning && (
        <div className="bg-gray-50 rounded-lg p-4 mb-4">
          <h4 className="text-sm font-medium text-gray-500 mb-2">中文释义</h4>
          <div className="space-y-1">
            {word.meanings.map((meaning, index) => (
              <div key={index} className="flex gap-2">
                <span className="text-blue-600 font-medium">{meaning.partOfSpeech}</span>
                <span className="text-gray-700">{meaning.definition}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {showExample && word.examples.length > 0 && (
        <div className="bg-yellow-50 rounded-lg p-4">
          <h4 className="text-sm font-medium text-yellow-700 mb-2">例句</h4>
          <div className="space-y-2">
            {word.examples.map((example, index) => (
              <div key={index} className="text-left">
                <p className="text-gray-700 italic">"{example.en}"</p>
                <p className="text-gray-500 text-sm mt-1">{example.zh}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
