import { Vocabulary, VocabularyType } from '@/types';

export const cet4Vocabulary: Vocabulary = {
  id: 'vocab-cet4',
  type: VocabularyType.CET4,
  name: 'CET4 四级词汇',
  description: '大学英语四级考试核心词汇，约4500个单词',
  wordCount: 50,
  words: [
    {
      id: 'word-cet4-1',
      word: 'abandon',
      phonetic: { uk: '/əˈbændən/', us: '/əˈbændən/' },
      meanings: [
        { partOfSpeech: 'v.', definition: '放弃，抛弃' },
        { partOfSpeech: 'n.', definition: '放任，狂热' },
      ],
      examples: [
        { en: 'He abandoned his plan.', zh: '他放弃了他的计划。' },
        { en: 'She abandoned herself to grief.', zh: '她沉溺于悲伤之中。' },
      ],
    },
    {
      id: 'word-cet4-2',
      word: 'ability',
      phonetic: { uk: '/əˈbɪləti/', us: '/əˈbɪləti/' },
      meanings: [
        { partOfSpeech: 'n.', definition: '能力，本领；才能' },
      ],
      examples: [
        { en: 'She has the ability to solve complex problems.', zh: '她有能力解决复杂问题。' },
      ],
    },
    {
      id: 'word-cet4-3',
      word: 'aboard',
      phonetic: { uk: '/əˈbɔːd/', us: '/əˈbɔːrd/' },
      meanings: [
        { partOfSpeech: 'prep.', definition: '在（船、飞机、车）上' },
        { partOfSpeech: 'adv.', definition: '在船（或飞机、车）上' },
      ],
      examples: [
        { en: 'We went aboard the ship.', zh: '我们上了船。' },
      ],
    },
    {
      id: 'word-cet4-4',
      word: 'absent',
      phonetic: { uk: '/ˈæbsənt/', us: '/ˈæbsənt/' },
      meanings: [
        { partOfSpeech: 'adj.', definition: '缺席的，不在场的' },
        { partOfSpeech: 'adj.', definition: '缺乏的' },
      ],
      examples: [
        { en: 'He was absent from the meeting.', zh: '他缺席了会议。' },
      ],
    },
    {
      id: 'word-cet4-5',
      word: 'accept',
      phonetic: { uk: '/əkˈsept/', us: '/əkˈsept/' },
      meanings: [
        { partOfSpeech: 'v.', definition: '接受，认可' },
        { partOfSpeech: 'v.', definition: '同意' },
      ],
      examples: [
        { en: 'I accept your invitation.', zh: '我接受你的邀请。' },
      ],
    },
    {
      id: 'word-cet4-6',
      word: 'achieve',
      phonetic: { uk: '/əˈtʃiːv/', us: '/əˈtʃiːv/' },
      meanings: [
        { partOfSpeech: 'v.', definition: '完成，实现' },
        { partOfSpeech: 'v.', definition: '达到' },
      ],
      examples: [
        { en: 'She achieved her goal.', zh: '她实现了她的目标。' },
      ],
    },
    {
      id: 'word-cet4-7',
      word: 'action',
      phonetic: { uk: '/ˈækʃn/', us: '/ˈækʃn/' },
      meanings: [
        { partOfSpeech: 'n.', definition: '行动，行为' },
        { partOfSpeech: 'n.', definition: '作用' },
      ],
      examples: [
        { en: 'Actions speak louder than words.', zh: '行动胜于言辞。' },
      ],
    },
    {
      id: 'word-cet4-8',
      word: 'active',
      phonetic: { uk: '/ˈæktɪv/', us: '/ˈæktɪv/' },
      meanings: [
        { partOfSpeech: 'adj.', definition: '活跃的，积极的' },
        { partOfSpeech: 'adj.', definition: '主动的' },
      ],
      examples: [
        { en: 'He is an active member of the club.', zh: '他是俱乐部的积极成员。' },
      ],
    },
    {
      id: 'word-cet4-9',
      word: 'actual',
      phonetic: { uk: '/ˈæktʃuəl/', us: '/ˈæktʃuəl/' },
      meanings: [
        { partOfSpeech: 'adj.', definition: '实际的，真实的' },
      ],
      examples: [
        { en: 'The actual cost was higher than expected.', zh: '实际成本比预期高。' },
      ],
    },
    {
      id: 'word-cet4-10',
      word: 'address',
      phonetic: { uk: '/əˈdres/', us: '/əˈdres/' },
      meanings: [
        { partOfSpeech: 'n.', definition: '地址，住址' },
        { partOfSpeech: 'v.', definition: '讲话；处理' },
      ],
      examples: [
        { en: 'What is your address?', zh: '你的地址是什么？' },
      ],
    },
  ],
};

export const cet6Vocabulary: Vocabulary = {
  id: 'vocab-cet6',
  type: VocabularyType.CET6,
  name: 'CET6 六级词汇',
  description: '大学英语六级考试核心词汇，约5500个单词',
  wordCount: 50,
  words: [
    {
      id: 'word-cet6-1',
      word: 'abnormal',
      phonetic: { uk: '/æbˈnɔːml/', us: '/æbˈnɔːrml/' },
      meanings: [
        { partOfSpeech: 'adj.', definition: '反常的，异常的' },
      ],
      examples: [
        { en: 'His behavior was abnormal.', zh: '他的行为异常。' },
      ],
    },
    {
      id: 'word-cet6-2',
      word: 'abolish',
      phonetic: { uk: '/əˈbɒlɪʃ/', us: '/əˈbɑːlɪʃ/' },
      meanings: [
        { partOfSpeech: 'v.', definition: '废除，废止' },
      ],
      examples: [
        { en: 'The law was abolished.', zh: '这项法律被废除了。' },
      ],
    },
    {
      id: 'word-cet6-3',
      word: 'abrupt',
      phonetic: { uk: '/əˈbrʌpt/', us: '/əˈbrʌpt/' },
      meanings: [
        { partOfSpeech: 'adj.', definition: '突然的，意外的' },
        { partOfSpeech: 'adj.', definition: '唐突的' },
      ],
      examples: [
        { en: 'His departure was abrupt.', zh: '他的离开很突然。' },
      ],
    },
    {
      id: 'word-cet6-4',
      word: 'absurd',
      phonetic: { uk: '/əbˈsɜːd/', us: '/əbˈsɜːrd/' },
      meanings: [
        { partOfSpeech: 'adj.', definition: '荒谬的，荒唐的' },
      ],
      examples: [
        { en: 'That is an absurd idea.', zh: '那是个荒谬的想法。' },
      ],
    },
    {
      id: 'word-cet6-5',
      word: 'accommodate',
      phonetic: { uk: '/əˈkɒmədeɪt/', us: '/əˈkɑːmədeɪt/' },
      meanings: [
        { partOfSpeech: 'v.', definition: '容纳，接纳' },
        { partOfSpeech: 'v.', definition: '适应' },
      ],
      examples: [
        { en: 'The hotel can accommodate 200 guests.', zh: '这家酒店可容纳200位客人。' },
      ],
    },
  ],
};

export const postgraduateVocabulary: Vocabulary = {
  id: 'vocab-postgrad',
  type: VocabularyType.POSTGRADUATE,
  name: '考研英语词汇',
  description: '研究生入学考试英语核心词汇',
  wordCount: 50,
  words: [
    {
      id: 'word-pg-1',
      word: 'acknowledge',
      phonetic: { uk: '/əkˈnɒlɪdʒ/', us: '/əkˈnɑːlɪdʒ/' },
      meanings: [
        { partOfSpeech: 'v.', definition: '承认，确认' },
        { partOfSpeech: 'v.', definition: '致谢' },
      ],
      examples: [
        { en: 'He acknowledged his mistake.', zh: '他承认了自己的错误。' },
      ],
    },
    {
      id: 'word-pg-2',
      word: 'acquire',
      phonetic: { uk: '/əˈkwaɪər/', us: '/əˈkwaɪər/' },
      meanings: [
        { partOfSpeech: 'v.', definition: '取得，获得' },
        { partOfSpeech: 'v.', definition: '学到' },
      ],
      examples: [
        { en: 'She acquired a new skill.', zh: '她学会了一项新技能。' },
      ],
    },
    {
      id: 'word-pg-3',
      word: 'acute',
      phonetic: { uk: '/əˈkjuːt/', us: '/əˈkjuːt/' },
      meanings: [
        { partOfSpeech: 'adj.', definition: '严重的，激烈的' },
        { partOfSpeech: 'adj.', definition: '敏锐的' },
      ],
      examples: [
        { en: 'There is an acute shortage of water.', zh: '严重缺水。' },
      ],
    },
  ],
};

export const toeflVocabulary: Vocabulary = {
  id: 'vocab-toefl',
  type: VocabularyType.TOEFL,
  name: 'TOEFL 托福词汇',
  description: '托福考试核心词汇，学术英语必备',
  wordCount: 50,
  words: [
    {
      id: 'word-toefl-1',
      word: 'adequate',
      phonetic: { uk: '/ˈædɪkwət/', us: '/ˈædɪkwət/' },
      meanings: [
        { partOfSpeech: 'adj.', definition: '足够的，适当的' },
      ],
      examples: [
        { en: 'We have adequate resources.', zh: '我们有足够的资源。' },
      ],
    },
    {
      id: 'word-toefl-2',
      word: 'adjacent',
      phonetic: { uk: '/əˈdʒeɪsnt/', us: '/əˈdʒeɪsnt/' },
      meanings: [
        { partOfSpeech: 'adj.', definition: '邻近的，毗邻的' },
      ],
      examples: [
        { en: 'The two houses are adjacent.', zh: '这两所房子相邻。' },
      ],
    },
  ],
};

export const ieltsVocabulary: Vocabulary = {
  id: 'vocab-ielts',
  type: VocabularyType.IELTS,
  name: 'IELTS 雅思词汇',
  description: '雅思考试核心词汇，覆盖听说读写',
  wordCount: 50,
  words: [
    {
      id: 'word-ielts-1',
      word: 'advantageous',
      phonetic: { uk: '/ˌædvənˈteɪdʒəs/', us: '/ˌædvənˈteɪdʒəs/' },
      meanings: [
        { partOfSpeech: 'adj.', definition: '有利的，有益的' },
      ],
      examples: [
        { en: 'This is an advantageous position.', zh: '这是一个有利的位置。' },
      ],
    },
    {
      id: 'word-ielts-2',
      word: 'advocate',
      phonetic: { uk: '/ˈædvəkeɪt/', us: '/ˈædvəkeɪt/' },
      meanings: [
        { partOfSpeech: 'v.', definition: '提倡，主张' },
        { partOfSpeech: 'n.', definition: '提倡者，拥护者' },
      ],
      examples: [
        { en: 'He advocates for reform.', zh: '他提倡改革。' },
      ],
    },
  ],
};

export const vocabularies: Vocabulary[] = [
  cet4Vocabulary,
  cet6Vocabulary,
  postgraduateVocabulary,
  toeflVocabulary,
  ieltsVocabulary,
];

export const getVocabularyByType = (type: VocabularyType): Vocabulary | undefined => {
  return vocabularies.find(v => v.type === type);
};
