'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppContext } from '@/context/AppContext';
import { Card, Button, ProgressBar, Badge } from '@/components/ui';
import { WrongWord, Word, VocabularyType } from '@/types';
import { vocabularies } from '@/data/vocabularies';
import { getRelativeTimeString, formatDate } from '@/lib/utils';

export default function WrongWordsPage() {
  const router = useRouter();
  const { state, removeWrongWord, updateWrongWordReview } = useAppContext();

  const [filter, setFilter] = useState<'all' | 'due' | 'reviewed'>('all');
  const [selectedWord, setSelectedWord] = useState<WrongWord | null>(null);
  const [selectedWordDetail, setSelectedWordDetail] = useState<Word | null>(null);
  const [reviewMode, setReviewMode] = useState(false);
  const [currentReviewIndex, setCurrentReviewIndex] = useState(0);
  const [reviewInput, setReviewInput] = useState('');
  const [reviewFeedback, setReviewFeedback] = useState<'correct' | 'wrong' | null>(null);

  const filteredWrongWords = state.wrongWords.filter((word) => {
    if (filter === 'due') {
      if (!word.reviewDueAt) return true;
      return new Date(word.reviewDueAt) <= new Date();
    }
    if (filter === 'reviewed') {
      return word.reviewCount > 0;
    }
    return true;
  });

  const dueReviews = state.wrongWords.filter((w) => {
    if (!w.reviewDueAt) return true;
    return new Date(w.reviewDueAt) <= new Date();
  });

  const findWordDetail = (wordStr: string): Word | null => {
    for (const vocab of vocabularies) {
      const word = vocab.words.find((w) => w.word.toLowerCase() === wordStr.toLowerCase());
      if (word) return word;
    }
    return null;
  };

  const handleSelectWord = (wrongWord: WrongWord) => {
    setSelectedWord(wrongWord);
    const detail = findWordDetail(wrongWord.word);
    setSelectedWordDetail(detail);
    setReviewMode(false);
  };

  const startReview = () => {
    const wordsToReview = filter === 'due' ? dueReviews : filteredWrongWords;
    if (wordsToReview.length === 0) return;
    setReviewMode(true);
    setCurrentReviewIndex(0);
    setReviewInput('');
    setReviewFeedback(null);
    const firstWord = wordsToReview[0];
    setSelectedWord(firstWord);
    setSelectedWordDetail(findWordDetail(firstWord.word));
  };

  const handleReviewSubmit = () => {
    const wordsToReview = filter === 'due' ? dueReviews : filteredWrongWords;
    const currentWord = wordsToReview[currentReviewIndex];
    if (!currentWord || !selectedWordDetail) return;

    const isCorrect = reviewInput.toLowerCase() === selectedWordDetail.word.toLowerCase();
    setReviewFeedback(isCorrect ? 'correct' : 'wrong');

    updateWrongWordReview(currentWord.wordId, isCorrect);

    setTimeout(() => {
      if (currentReviewIndex < wordsToReview.length - 1) {
        const nextIndex = currentReviewIndex + 1;
        setCurrentReviewIndex(nextIndex);
        const nextWord = wordsToReview[nextIndex];
        setSelectedWord(nextWord);
        setSelectedWordDetail(findWordDetail(nextWord.word));
        setReviewInput('');
        setReviewFeedback(null);
      } else {
        setReviewMode(false);
        setReviewInput('');
        setReviewFeedback(null);
      }
    }, 1500);
  };

  const handleRemoveWord = (wordId: string) => {
    removeWrongWord(wordId);
    if (selectedWord?.wordId === wordId) {
      setSelectedWord(null);
      setSelectedWordDetail(null);
    }
  };

  const getMasteryStars = (level: number) => {
    return '★'.repeat(level) + '☆'.repeat(3 - level);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">错词本</h1>
        <p className="text-gray-500">
          共 {state.wrongWords.length} 个错词，{dueReviews.length} 个待复习
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Card>
          <div className="text-center">
            <p className="text-4xl font-bold text-red-600 mb-2">{state.wrongWords.length}</p>
            <p className="text-sm text-gray-500">总错词数</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-4xl font-bold text-yellow-600 mb-2">{dueReviews.length}</p>
            <p className="text-sm text-gray-500">待复习数</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-4xl font-bold text-green-600 mb-2">
              {state.wrongWords.filter((w) => w.reviewCount > 0).length}
            </p>
            <p className="text-sm text-gray-500">已复习数</p>
          </div>
        </Card>
      </div>

      <div className="flex items-center justify-between mb-6">
        <div className="flex gap-2">
          {(['all', 'due', 'reviewed'] as const).map((f) => (
            <Button
              key={f}
              variant={filter === f ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setFilter(f)}
            >
              {f === 'all' ? '全部' : f === 'due' ? '待复习' : '已复习'}
            </Button>
          ))}
        </div>
        <div className="flex gap-2">
          {filteredWrongWords.length > 0 && (
            <Button onClick={startReview}>🔄 开始复习</Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <Card title={`错词列表 (${filteredWrongWords.length})`}>
            {filteredWrongWords.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-4xl mb-4">🎉</p>
                <p className="text-gray-500">暂无错词，继续保持！</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {filteredWrongWords.map((word) => (
                  <div
                    key={word.wordId}
                    onClick={() => handleSelectWord(word)}
                    className={`p-3 rounded-lg cursor-pointer transition-colors ${
                      selectedWord?.wordId === word.wordId
                        ? 'bg-blue-50 border border-blue-200'
                        : 'bg-gray-50 hover:bg-gray-100 border border-transparent'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-800">{word.word}</p>
                        <p className="text-xs text-gray-500">
                          错误 {word.wrongCount} 次 · {getRelativeTimeString(word.lastWrongAt)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-yellow-600">{getMasteryStars(word.masteryLevel)}</p>
                        <p className="text-xs text-gray-400">复习 {word.reviewCount} 次</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        <div className="lg:col-span-2">
          {selectedWord && selectedWordDetail ? (
            <Card title="单词详情">
              {reviewMode ? (
                <div className="text-center">
                  <div className="mb-4">
                    <Badge variant="info">
                      第 {currentReviewIndex + 1} / {filteredWrongWords.length} 个
                    </Badge>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-6 mb-6">
                    <div className="text-sm text-gray-500 mb-2">中文释义</div>
                    <div className="space-y-1">
                      {selectedWordDetail.meanings.map((m, i) => (
                        <p key={i} className="text-gray-700">
                          <span className="text-blue-600 font-medium">{m.partOfSpeech}</span> {m.definition}
                        </p>
                      ))}
                    </div>
                  </div>

                  {selectedWordDetail.examples.length > 0 && (
                    <div className="bg-yellow-50 rounded-lg p-4 mb-6">
                      <div className="text-sm text-yellow-700 mb-2">例句</div>
                      <p className="text-gray-700 italic">"{selectedWordDetail.examples[0].en}"</p>
                      <p className="text-gray-500 text-sm mt-1">{selectedWordDetail.examples[0].zh}</p>
                    </div>
                  )}

                  <div className="mb-4">
                    <input
                      type="text"
                      value={reviewInput}
                      onChange={(e) => setReviewInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && reviewFeedback === null) {
                          handleReviewSubmit();
                        }
                      }}
                      placeholder="输入单词拼写..."
                      disabled={reviewFeedback !== null}
                      className={`w-full text-2xl font-mono text-center border-2 rounded-xl p-4 focus:outline-none transition-colors ${
                        reviewFeedback === 'correct'
                          ? 'border-green-500 bg-green-50'
                          : reviewFeedback === 'wrong'
                          ? 'border-red-500 bg-red-50'
                          : 'border-gray-200 focus:border-blue-500'
                      }`}
                      autoFocus
                    />
                  </div>

                  {reviewFeedback !== null && (
                    <div
                      className={`mb-4 p-4 rounded-lg text-lg font-bold ${
                        reviewFeedback === 'correct'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {reviewFeedback === 'correct' ? (
                        <span>✅ 正确！答案是: {selectedWordDetail.word}</span>
                      ) : (
                        <span>❌ 错误！正确答案是: {selectedWordDetail.word}</span>
                      )}
                    </div>
                  )}

                  <Button
                    onClick={handleReviewSubmit}
                    disabled={reviewFeedback !== null || !reviewInput}
                    size="lg"
                    className="w-full"
                  >
                    {reviewFeedback !== null ? '继续下一个...' : '确认'}
                  </Button>
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-2xl font-bold text-gray-800">{selectedWordDetail.word}</h3>
                    <Button variant="ghost" size="sm" onClick={() => handleRemoveWord(selectedWord.wordId)}>
                      🗑️ 移除
                    </Button>
                  </div>

                  <div className="flex gap-4 mb-6">
                    <Badge variant="error">错误 {selectedWord.wrongCount} 次</Badge>
                    <Badge variant="info">复习 {selectedWord.reviewCount} 次</Badge>
                    <Badge variant={selectedWord.masteryLevel >= 3 ? 'success' : 'warning'}>
                      掌握程度: {getMasteryStars(selectedWord.masteryLevel)}
                    </Badge>
                  </div>

                  <div className="flex gap-4 mb-6">
                    <div className="bg-blue-50 px-4 py-2 rounded-lg">
                      <span className="text-sm text-gray-500">英音</span>
                      <p className="font-mono text-blue-600">{selectedWordDetail.phonetic.uk}</p>
                    </div>
                    <div className="bg-green-50 px-4 py-2 rounded-lg">
                      <span className="text-sm text-gray-500">美音</span>
                      <p className="font-mono text-green-600">{selectedWordDetail.phonetic.us}</p>
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4 mb-4">
                    <h4 className="text-sm font-medium text-gray-700 mb-2">中文释义</h4>
                    <div className="space-y-2">
                      {selectedWordDetail.meanings.map((meaning, index) => (
                        <div key={index} className="flex gap-2">
                          <span className="text-blue-600 font-medium">{meaning.partOfSpeech}</span>
                          <span className="text-gray-700">{meaning.definition}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {selectedWordDetail.examples.length > 0 && (
                    <div className="bg-yellow-50 rounded-lg p-4">
                      <h4 className="text-sm font-medium text-yellow-700 mb-2">例句</h4>
                      <div className="space-y-3">
                        {selectedWordDetail.examples.map((example, index) => (
                          <div key={index}>
                            <p className="text-gray-700 italic">"{example.en}"</p>
                            <p className="text-gray-500 text-sm mt-1">{example.zh}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="mt-6 flex gap-3">
                    <Button onClick={() => router.push(`/practice?type=${VocabularyType.CET4}`)}>
                      🚀 去练习
                    </Button>
                  </div>
                </div>
              )}
            </Card>
          ) : (
            <Card>
              <div className="text-center py-12">
                <p className="text-4xl mb-4">👈</p>
                <p className="text-gray-500">选择左侧的错词查看详情</p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
