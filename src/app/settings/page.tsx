'use client';

import { useAppContext } from '@/context/AppContext';
import { Card, Button } from '@/components/ui';
import { UserSettings } from '@/types';

export default function SettingsPage() {
  const { state, updateSettings } = useAppContext();

  const handleToggle = (key: keyof UserSettings) => {
    if (typeof state.settings[key] === 'boolean') {
      updateSettings({ [key]: !state.settings[key] });
    }
  };

  const handleSelectChange = (
    key: 'pronounceType' | 'keyboardLayout',
    value: string
  ) => {
    updateSettings({ [key]: value });
  };

  const handleNumberChange = (key: 'dailyGoalWords' | 'dailyGoalTime', value: number) => {
    updateSettings({ [key]: value });
  };

  const ToggleSwitch = ({
    checked,
    onChange,
    label,
    description,
  }: {
    checked: boolean;
    onChange: () => void;
    label: string;
    description?: string;
  }) => (
    <div className="flex items-center justify-between py-3">
      <div>
        <p className="font-medium text-gray-800">{label}</p>
        {description && <p className="text-sm text-gray-500">{description}</p>}
      </div>
      <button
        onClick={onChange}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
          checked ? 'bg-blue-600' : 'bg-gray-300'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
            checked ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">设置</h1>
        <p className="text-gray-500">自定义你的学习体验</p>
      </div>

      <div className="space-y-6">
        <Card title="发音设置">
          <div className="space-y-1">
            <ToggleSwitch
              checked={state.settings.autoPronounce}
              onChange={() => handleToggle('autoPronounce')}
              label="自动发音"
              description="单词出现时自动发音"
            />
            <ToggleSwitch
              checked={state.settings.loopPronounce}
              onChange={() => handleToggle('loopPronounce')}
              label="循环发音"
              description="点击发音按钮后循环播放"
            />
            <div className="py-3">
              <p className="font-medium text-gray-800 mb-2">发音类型</p>
              <div className="flex gap-2">
                <Button
                  variant={state.settings.pronounceType === 'uk' ? 'primary' : 'secondary'}
                  onClick={() => handleSelectChange('pronounceType', 'uk')}
                >
                  🇬🇧 英音
                </Button>
                <Button
                  variant={state.settings.pronounceType === 'us' ? 'primary' : 'secondary'}
                  onClick={() => handleSelectChange('pronounceType', 'us')}
                >
                  🇺🇸 美音
                </Button>
              </div>
            </div>
          </div>
        </Card>

        <Card title="显示设置">
          <div className="space-y-1">
            <ToggleSwitch
              checked={state.settings.showPhonetic}
              onChange={() => handleToggle('showPhonetic')}
              label="显示音标"
              description="练习时显示单词音标"
            />
            <ToggleSwitch
              checked={state.settings.showMeaning}
              onChange={() => handleToggle('showMeaning')}
              label="显示释义"
              description="练习时显示中文释义"
            />
            <ToggleSwitch
              checked={state.settings.showExample}
              onChange={() => handleToggle('showExample')}
              label="显示例句"
              description="练习时显示例句"
            />
          </div>
        </Card>

        <Card title="每日目标">
          <div className="space-y-6">
            <div>
              <div className="flex justify-between items-center mb-2">
                <p className="font-medium text-gray-800">每日单词目标</p>
                <span className="text-sm text-blue-600 font-medium">
                  {state.settings.dailyGoalWords} 个
                </span>
              </div>
              <input
                type="range"
                min="5"
                max="100"
                step="5"
                value={state.settings.dailyGoalWords}
                onChange={(e) => handleNumberChange('dailyGoalWords', Number(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>5</span>
                <span>50</span>
                <span>100</span>
              </div>
            </div>
            <div>
              <div className="flex justify-between items-center mb-2">
                <p className="font-medium text-gray-800">每日时间目标</p>
                <span className="text-sm text-blue-600 font-medium">
                  {state.settings.dailyGoalTime} 分钟
                </span>
              </div>
              <input
                type="range"
                min="5"
                max="120"
                step="5"
                value={state.settings.dailyGoalTime}
                onChange={(e) => handleNumberChange('dailyGoalTime', Number(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>5分钟</span>
                <span>60分钟</span>
                <span>120分钟</span>
              </div>
            </div>
          </div>
        </Card>

        <Card title="键盘设置">
          <div className="py-3">
            <p className="font-medium text-gray-800 mb-2">键盘布局</p>
            <div className="flex gap-2 flex-wrap">
              <Button
                variant={state.settings.keyboardLayout === 'qwerty' ? 'primary' : 'secondary'}
                onClick={() => handleSelectChange('keyboardLayout', 'qwerty')}
              >
                QWERTY
              </Button>
              <Button
                variant={state.settings.keyboardLayout === 'dvorak' ? 'primary' : 'secondary'}
                onClick={() => handleSelectChange('keyboardLayout', 'dvorak')}
              >
                Dvorak
              </Button>
              <Button
                variant={state.settings.keyboardLayout === 'colemak' ? 'primary' : 'secondary'}
                onClick={() => handleSelectChange('keyboardLayout', 'colemak')}
              >
                Colemak
              </Button>
            </div>
            <p className="text-sm text-gray-500 mt-2">
              选择适合你的键盘布局，练习时键盘反馈会使用对应布局
            </p>
          </div>
        </Card>

        <Card title="数据管理">
          <div className="space-y-4">
            <div>
              <p className="font-medium text-gray-800 mb-2">数据存储位置</p>
              <p className="text-sm text-gray-500">
                所有数据都存储在浏览器的 localStorage 中，不会上传到服务器。
                建议定期导出数据进行备份。
              </p>
            </div>
            <div className="flex gap-2 flex-wrap">
              <Button
                variant="outline"
                onClick={() => {
                  window.location.href = '/stats';
                }}
              >
                📄 导出数据
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  if (confirm('确定要清空所有数据吗？此操作不可恢复！')) {
                    localStorage.clear();
                    window.location.reload();
                  }
                }}
              >
                🗑️ 清空数据
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
