interface KeyboardProps {
  feedback: Record<string, 'correct' | 'wrong' | 'active'>;
  layout?: 'qwerty' | 'dvorak' | 'colemak';
}

const QWERTY_LAYOUT = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
];

const DVORAK_LAYOUT = [
  ['\'', ',', '.', 'p', 'y', 'f', 'g', 'c', 'r', 'l'],
  ['a', 'o', 'e', 'u', 'i', 'd', 'h', 't', 'n', 's'],
  [';', 'q', 'j', 'k', 'x', 'b', 'm', 'w', 'v', 'z'],
];

const COLEMAK_LAYOUT = [
  ['q', 'w', 'f', 'p', 'g', 'j', 'l', 'u', 'y', ';'],
  ['a', 'r', 's', 't', 'd', 'h', 'n', 'e', 'i', 'o'],
  ['z', 'x', 'c', 'v', 'b', 'k', 'm'],
];

export function Keyboard({ feedback, layout = 'qwerty' }: KeyboardProps) {
  const getLayout = () => {
    switch (layout) {
      case 'dvorak':
        return DVORAK_LAYOUT;
      case 'colemak':
        return COLEMAK_LAYOUT;
      default:
        return QWERTY_LAYOUT;
    }
  };

  const layoutKeys = getLayout();

  const getKeyClass = (key: string) => {
    const status = feedback[key.toLowerCase()];
    const baseClass = 'keyboard-key w-10 h-10 text-sm';

    if (status === 'active') {
      return `${baseClass} keyboard-key.active`;
    }
    if (status === 'wrong') {
      return `${baseClass} keyboard-key.wrong`;
    }
    if (status === 'correct') {
      return `${baseClass} keyboard-key.correct`;
    }
    return `${baseClass} keyboard-key.default`;
  };

  return (
    <div className="bg-gray-100 rounded-xl p-4">
      <div className="space-y-2">
        {layoutKeys.map((row, rowIndex) => (
          <div
            key={rowIndex}
            className="flex justify-center gap-1"
            style={{ marginLeft: `${rowIndex * 16}px` }}
          >
            {row.map((key) => (
              <div key={key} className={getKeyClass(key)}>
                {key.toUpperCase()}
              </div>
            ))}
          </div>
        ))}
        <div className="flex justify-center gap-1">
          <div className="keyboard-key w-64 h-10 text-sm keyboard-key.default">
            Space
          </div>
        </div>
      </div>
    </div>
  );
}
