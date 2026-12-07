// input: Approved English love language test copy, 30 everyday statements, and shared 0-100 scoring math
// output: Question bank, independent five-category scoring, local session helpers, and page/FAQ copy for /love-language-test/
// pos: src/data/loveLanguageQuiz.ts (更新规则：题库、文案或计分口径变更需同步本注释、src/data/README.md 与 /love-language-test/ 页面)

export const LOVE_LANGUAGE_BANK_VERSION = '1.0-2026-12-07';
export const LOVE_LANGUAGE_STORAGE_KEY = 'soulvirtues_love_language_' + LOVE_LANGUAGE_BANK_VERSION;

export const LOVE_LANGUAGE_CODES = ['WA', 'AS', 'RG', 'QT', 'PT'] as const;
export type LoveLanguageCode = (typeof LOVE_LANGUAGE_CODES)[number];

export interface LoveLanguageMeta {
  code: LoveLanguageCode;
  name: string;
  shortLabel: string;
  hex: string;
  tagline: string;
  description: string;
}

export interface LoveLanguageQuestion {
  id: string;
  number: number;
  language: LoveLanguageCode;
  reverse: boolean;
  q: string;
}

export interface LoveLanguageContribution {
  questionIndex: number;
  answerIndex: number;
  language: LoveLanguageCode;
  points: number;
}

export interface LoveLanguageScoreResult {
  raw: Record<LoveLanguageCode, number>;
  pct: Record<LoveLanguageCode, number>;
  ranked: LoveLanguageCode[];
  primary: LoveLanguageCode | null;
  secondary: LoveLanguageCode | null;
  kind: 'incomplete' | 'balanced' | 'tied' | 'close' | 'dominant';
  leaders: LoveLanguageCode[];
  answeredCount: number;
  contributions: LoveLanguageContribution[];
}

export const LOVE_LANGUAGE_LIKERT_LABELS: string[] = [
  'Strongly disagree',
  'Disagree',
  'Neither agree nor disagree',
  'Agree',
  'Strongly agree',
];

export const LOVE_LANGUAGES: Record<LoveLanguageCode, LoveLanguageMeta> = {
  WA: {
    code: 'WA',
    name: 'Words of Affirmation',
    shortLabel: 'KIND WORDS',
    hex: '#facc15',
    tagline: 'Specific appreciation, sincere thanks, and encouraging words stay with you.',
    description:
      'You tend to feel most cared for when appreciation is spoken or written clearly. Specific compliments, honest encouragement, and genuine thanks carry lasting weight.',
  },
  AS: {
    code: 'AS',
    name: 'Acts of Service',
    shortLabel: 'HELPFUL ACTIONS',
    hex: '#38bdf8',
    tagline: 'Practical help and someone stepping in to lighten your load speak loudest.',
    description:
      'You tend to feel most supported when someone notices what is on your plate and helps without being asked. Follow-through and everyday errands often matter more than long speeches.',
  },
  RG: {
    code: 'RG',
    name: 'Receiving Gifts',
    shortLabel: 'THOUGHTFUL GIFTS',
    hex: '#f472b6',
    tagline: 'A small, thoughtful keepsake shows someone remembered you.',
    description:
      'You tend to feel valued through tangible tokens of thoughtfulness. Price matters far less than knowing someone noticed what you like and took a moment to pick something for you.',
  },
  QT: {
    code: 'QT',
    name: 'Quality Time',
    shortLabel: 'UNDIVIDED ATTENTION',
    hex: '#4ade80',
    tagline: 'Unhurried conversations with phones put away make you feel closest.',
    description:
      'You tend to feel most connected when someone gives you their full, uninterrupted attention. Shared focus and unhurried conversation matter more than whatever activity is planned.',
  },
  PT: {
    code: 'PT',
    name: 'Physical Touch',
    shortLabel: 'PHYSICAL CLOSENESS',
    hex: '#fb923c',
    tagline: 'A warm hug or reassuring touch helps you feel grounded and cared for.',
    description:
      'You tend to feel reassured and close through appropriate everyday affection, such as a warm hug, sitting side by side, or a comforting hand on your shoulder in a hard moment.',
  },
};

export const LOVE_LANGUAGE_QUESTIONS: LoveLanguageQuestion[] = [
  // Words of Affirmation (1-6)
  {
    id: 'LL-WA-01',
    number: 1,
    language: 'WA',
    reverse: false,
    q: 'I feel most valued when someone tells me specifically what they appreciate about me.',
  },
  {
    id: 'LL-WA-02',
    number: 2,
    language: 'WA',
    reverse: false,
    q: 'A genuine, unexpected compliment stays with me for days.',
  },
  {
    id: 'LL-WA-03',
    number: 3,
    language: 'WA',
    reverse: true,
    q: 'I rarely need words of approval to feel good about myself.',
  },
  {
    id: 'LL-WA-04',
    number: 4,
    language: 'WA',
    reverse: false,
    q: 'Hearing a sincere "thank you" for something small makes my day.',
  },
  {
    id: 'LL-WA-05',
    number: 5,
    language: 'WA',
    reverse: false,
    q: 'I remember the exact kind things people have said to me.',
  },
  {
    id: 'LL-WA-06',
    number: 6,
    language: 'WA',
    reverse: true,
    q: 'Praise from others usually does not change how I feel.',
  },

  // Acts of Service (7-12)
  {
    id: 'LL-AS-01',
    number: 7,
    language: 'AS',
    reverse: false,
    q: 'When someone takes a chore off my plate without being asked, I feel cared for.',
  },
  {
    id: 'LL-AS-02',
    number: 8,
    language: 'AS',
    reverse: false,
    q: 'Help with a tedious task means more to me than a thoughtful speech.',
  },
  {
    id: 'LL-AS-03',
    number: 9,
    language: 'AS',
    reverse: true,
    q: 'I prefer to handle my own tasks and rarely want help.',
  },
  {
    id: 'LL-AS-04',
    number: 10,
    language: 'AS',
    reverse: false,
    q: 'Small practical favors make me feel supported.',
  },
  {
    id: 'LL-AS-05',
    number: 11,
    language: 'AS',
    reverse: false,
    q: 'It matters to me when someone notices what I am busy with and steps in.',
  },
  {
    id: 'LL-AS-06',
    number: 12,
    language: 'AS',
    reverse: true,
    q: 'I would rather receive a nice message than have someone run my errands.',
  },

  // Receiving Gifts (13-18)
  {
    id: 'LL-RG-01',
    number: 13,
    language: 'RG',
    reverse: false,
    q: 'A small, thoughtful gift tells me someone was thinking of me.',
  },
  {
    id: 'LL-RG-02',
    number: 14,
    language: 'RG',
    reverse: false,
    q: 'I enjoy the moment of opening something chosen just for me.',
  },
  {
    id: 'LL-RG-03',
    number: 15,
    language: 'RG',
    reverse: true,
    q: 'Gifts do not mean much to me, whatever they cost.',
  },
  {
    id: 'LL-RG-04',
    number: 16,
    language: 'RG',
    reverse: false,
    q: 'I care more about the thought behind a present than its price.',
  },
  {
    id: 'LL-RG-05',
    number: 17,
    language: 'RG',
    reverse: false,
    q: 'I keep the small gifts people have given me.',
  },
  {
    id: 'LL-RG-06',
    number: 18,
    language: 'RG',
    reverse: true,
    q: 'I would skip gift-giving altogether if I could.',
  },

  // Quality Time (19-24)
  {
    id: 'LL-QT-01',
    number: 19,
    language: 'QT',
    reverse: false,
    q: 'Undivided attention from someone I care about is one of my favorite things.',
  },
  {
    id: 'LL-QT-02',
    number: 20,
    language: 'QT',
    reverse: false,
    q: 'A long talk with no phones around makes me feel close to someone.',
  },
  {
    id: 'LL-QT-03',
    number: 21,
    language: 'QT',
    reverse: true,
    q: 'Being in the same room is enough; I do not need focused time together.',
  },
  {
    id: 'LL-QT-04',
    number: 22,
    language: 'QT',
    reverse: false,
    q: 'Plans that leave room to talk matter more to me than what we actually do.',
  },
  {
    id: 'LL-QT-05',
    number: 23,
    language: 'QT',
    reverse: false,
    q: 'I feel disconnected when everyone is looking at their screens instead of talking.',
  },
  {
    id: 'LL-QT-06',
    number: 24,
    language: 'QT',
    reverse: true,
    q: 'I am just as happy doing my own thing near someone as talking with them.',
  },

  // Physical Touch (25-30)
  {
    id: 'LL-PT-01',
    number: 25,
    language: 'PT',
    reverse: false,
    q: 'A warm hug from someone close to me makes me feel safe.',
  },
  {
    id: 'LL-PT-02',
    number: 26,
    language: 'PT',
    reverse: false,
    q: 'Sitting shoulder to shoulder with a friend feels reassuring.',
  },
  {
    id: 'LL-PT-03',
    number: 27,
    language: 'PT',
    reverse: true,
    q: 'I am uneasy with most physical closeness, even with people I know well.',
  },
  {
    id: 'LL-PT-04',
    number: 28,
    language: 'PT',
    reverse: false,
    q: 'A hand on my shoulder in a hard moment means a lot to me.',
  },
  {
    id: 'LL-PT-05',
    number: 29,
    language: 'PT',
    reverse: false,
    q: 'I like it when people close to me are physically affectionate.',
  },
  {
    id: 'LL-PT-06',
    number: 30,
    language: 'PT',
    reverse: true,
    q: 'I would avoid hugs and touch even when I trust the person.',
  },
];

export function isLoveLanguageAnswer(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 4;
}

export function encodeLoveLanguageAnswers(
  answers: (number | null)[],
  questions: LoveLanguageQuestion[] = LOVE_LANGUAGE_QUESTIONS,
): string {
  if (
    answers.length !== questions.length ||
    answers.some(value => value !== null && !isLoveLanguageAnswer(value))
  ) {
    throw new Error('Invalid love language quiz answers');
  }
  return JSON.stringify({
    version: LOVE_LANGUAGE_BANK_VERSION,
    answers: Object.fromEntries(questions.map((q, index) => [q.id, answers[index]])),
  });
}

export function decodeLoveLanguageAnswers(
  serialized: string,
  questions: LoveLanguageQuestion[] = LOVE_LANGUAGE_QUESTIONS,
): (number | null)[] | null {
  let saved: unknown;
  try {
    saved = JSON.parse(serialized);
  } catch {
    return null;
  }
  if (
    !saved ||
    typeof saved !== 'object' ||
    Array.isArray(saved) ||
    (saved as { version?: unknown }).version !== LOVE_LANGUAGE_BANK_VERSION
  ) {
    return null;
  }
  const map = (saved as { answers?: unknown }).answers;
  if (!map || typeof map !== 'object' || Array.isArray(map)) return null;
  if (Object.keys(map).length !== questions.length) return null;
  const answers = questions.map(q =>
    Object.prototype.hasOwnProperty.call(map, q.id)
      ? ((map as Record<string, unknown>)[q.id] as number | null)
      : undefined,
  );
  if (answers.some(value => value !== null && !isLoveLanguageAnswer(value))) return null;
  return answers as (number | null)[];
}

export function classifyLoveLanguageProfile(
  pct: Record<LoveLanguageCode, number>,
  answeredCount: number,
  total: number,
) {
  const ranked = [...LOVE_LANGUAGE_CODES].sort((a, b) => pct[b] - pct[a]);
  const highest = pct[ranked[0]];
  const exactLeaders = ranked.filter(code => pct[code].toFixed(1) === highest.toFixed(1));
  const closeLeaders = ranked.filter(code => highest - pct[code] <= 3);

  let kind: LoveLanguageScoreResult['kind'];
  if (answeredCount < total) kind = 'incomplete';
  else if (highest <= 50) kind = 'balanced';
  else if (exactLeaders.length > 1) kind = 'tied';
  else if (closeLeaders.length > 1) kind = 'close';
  else kind = 'dominant';

  const leaders =
    kind === 'close' ? closeLeaders : kind === 'tied' ? exactLeaders : [ranked[0]];

  return { ranked, leaders, kind };
}

export function computeLoveLanguageScores(
  answers: (number | null | undefined)[],
  questions: LoveLanguageQuestion[] = LOVE_LANGUAGE_QUESTIONS,
): LoveLanguageScoreResult {
  const raw = Object.fromEntries(LOVE_LANGUAGE_CODES.map(code => [code, 0])) as Record<
    LoveLanguageCode,
    number
  >;
  const counts = { ...raw };
  const contributions: LoveLanguageContribution[] = [];
  let answeredCount = 0;

  questions.forEach((q, questionIndex) => {
    const answer = answers[questionIndex];
    if (!isLoveLanguageAnswer(answer)) return;
    const keyed = q.reverse ? 5 - answer : answer + 1;
    const points = keyed - 3;
    raw[q.language] += points;
    counts[q.language]++;
    answeredCount++;
    if (points !== 0) {
      contributions.push({
        questionIndex,
        answerIndex: answer,
        language: q.language,
        points,
      });
    }
  });

  // Equivalent to 100 * (average(keyed) - 1) / 4 with 50 as the midpoint.
  const pct = Object.fromEntries(
    LOVE_LANGUAGE_CODES.map(code => [
      code,
      counts[code] ? 50 + (25 * raw[code]) / counts[code] : 50,
    ]),
  ) as Record<LoveLanguageCode, number>;

  const profile = classifyLoveLanguageProfile(pct, answeredCount, questions.length);
  const second = profile.ranked[1];
  const hasDistinctSecondary =
    profile.kind === 'dominant' &&
    pct[second] > 50 &&
    pct[second].toFixed(1) !== pct[profile.ranked[2]].toFixed(1);

  return {
    raw,
    pct,
    ...profile,
    answeredCount,
    contributions,
    primary: profile.kind === 'dominant' ? profile.ranked[0] : null,
    secondary: hasDistinctSecondary ? second : null,
  };
}

export const LOVE_LANGUAGE_COPY = {
  title: 'Love Language Test — Find Your Top Love Language Free',
  description:
    'Take a free love language test. See your ranking across the five love languages, get a shareable result card, and unlock a deeper report if you want it.',
  h1: 'Love Language Test',
  entry: {
    intro:
      'A love language is simply the way a person gives and feels love. This short test looks at five common ways people do that and shows you how much each one fits you, ranked from strongest to weakest.',
    ctaLabel: 'Start the Free Love Language Test',
    trustNote:
      'No account, no email, no card. Answer the questions and your results appear as soon as you finish.',
    crossLinkPrefix: 'Looking for a different kind of self-discovery? Our ',
    crossLinkAnchor: 'soul virtues test',
    crossLinkHref: '/#test',
    crossLinkSuffix: ' looks at character traits instead of love.',
  },
  howItWorks: {
    title: 'How the questions work',
    intro: 'The test uses a five-point scale for every question:',
    scaleItems: [
      'Strongly disagree',
      'Disagree',
      'Neither agree nor disagree',
      'Agree',
      'Strongly agree',
    ],
    p1: 'One question at a time, about three to five minutes in total. Your progress is saved locally as you go, so you can stop and come back. A few questions are reverse-worded; those are marked, and their answers are flipped when we add up the score.',
    p2Prefix:
      'Each of the five love languages is scored on its own from 0 to 100, with 50 as the midpoint. The formula is 100 × (average − 1) ÷ 4. The scores do not need to add up to 100, and scores within three points of each other are shown as tied. If you want to see exactly ',
    methodAnchor: 'how this quiz is scored',
    methodHref: '/method/',
    p2Suffix: ', we explain the same method on our site.',
  },
  whatYouSee: {
    title: 'What you see at the end',
    p1: 'When you finish, you get a simple result: your five love languages ranked, the one that stands out most marked for you, and a short note if your answers are fairly even (we call that "no strong preference"). If two or more are close, we show them side by side rather than picking a winner.',
    p2: 'You also get a result card you can download as a PNG and share. It sums up your ranking in one image.',
    p3Part1: 'This is a light self-reflection quiz. If you also want to look at character themes rather than love, there is a ',
    soulsAnchor: 'soul virtues quiz',
    soulsHref: '/souls/',
    p3Part2: ' that groups answers across seven themes. If you are comparing different kinds of quizzes, our guide on ',
    colorsAnchor: 'how different quiz types compare',
    colorsHref: '/soul-colors/',
    p3Part3: ' explains how they differ.',
    disclaimer:
      'For entertainment and self-reflection only — not a psychological or medical assessment, and not a relationship diagnosis.',
  },
  freeVsOptional: {
    title: 'Free vs. optional report',
    p1: 'The full test is free: no account, no card, no paywall. You get your five scores in order, a review of your answers, and the PNG result card. That is the whole free experience.',
    p2: 'Your answers stay in your browser for the free test and results; you do not need to sign in to see them.',
    p3: 'If you would like a deeper read, there is an optional one-time report you can unlock from the results page, after you have already seen your free result. It is not required, there is no subscription, and nothing is charged until you choose it. The report adds a longer, personalized breakdown of all five languages, suggestions for everyday situations, a printable PDF, and 30 days of online access.',
    p4: 'Before you buy, please know: this is for entertainment and self-reflection, not a psychological or medical assessment. By purchasing you confirm you are 18 or older, or have a guardian\'s consent. For the paid report, your answers are sent to AI to generate the text; your name, email, payment details, access tokens, and notes are not sent. The report language depends on what is supported at the time of purchase.',
    p5Prefix: 'Want to go further after seeing your result? You can ',
    compareAnchor: 'find your leading trait first',
    compareHref: '/compare/',
    p5Suffix: ' and then read the guides that match it.',
    optionalCardBadge: 'OPTIONAL · ONE-TIME REPORT (COMING SOON)',
    optionalCardTitle: 'Deeper Five-Language Personalized Report',
    optionalCardStatus:
      'Optional report checkout and pricing are pending final release. Your complete 5-category scores, answer review, and downloadable PNG result card above are 100% free with no account required.',
  },
  faqTitle: 'Frequently Asked Questions',
  faq: [
    {
      q: 'What is a love language test?',
      a: 'It is a short self-reflection quiz that sorts the ways people give and feel love into five categories and shows how much each one fits you. It does not judge your character and it is not a psychological diagnosis.',
    },
    {
      q: 'What are the five love languages?',
      a: 'Words of Affirmation (feeling loved through kind words), Acts of Service (through helpful actions), Receiving Gifts (through thoughtful gifts), Quality Time (through undivided attention), and Physical Touch (through appropriate physical closeness).',
    },
    {
      q: 'Is this love language test free?',
      a: 'Yes. The full test, your five scores, and the shareable result card are free, with no account or payment. Only the optional deeper report costs anything, and that is a one-time purchase with no subscription.',
    },
    {
      q: 'Is this an official Five Love Languages test?',
      a: 'No. This is an independent self-reflection quiz. "Five Love Languages" is a general concept, and this test is not authorized or endorsed by any official organization.',
    },
    {
      q: 'How accurate is it?',
      a: 'Treat it as fun and a prompt for self-reflection, not a psychological measurement. The questions use everyday situations and take a few minutes; the result is meant to start a conversation, not to label you.',
    },
  ],
} as const;
