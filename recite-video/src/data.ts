// 2026년 8월 25일 입트영 통암기문장 및 주요표현
// Clip durations (seconds) measured from the generated TTS wav files.
export const DUR: Record<string, number> = {
  intro_ko: 8.018,
  s1_ko: 2.41,
  s1_en: 3.651,
  s2_ko: 2.047,
  s2_en: 1.44,
  s3_ko: 1.557,
  s3_en: 2.096,
  e1_ko: 5.321,
  e1_en: 6.672,
  e2_ko: 7.063,
  e2_en: 5.936,
  e3_ko: 8.877,
  e3_en: 9.52,
  e4_ko: 5.478,
  e4_en: 4.892,
  e5_ko: 4.765,
  e5_en: 4.625,
  e6_ko: 5.235,
  e6_en: 4.994,
  outro_ko: 4.595,
};

export type SentenceItem = {
  id: string;
  ko: string;
  en: string;
  emoji: string;
};

export type ExpressionItem = {
  id: string;
  word: string;
  meaning: string;
  exampleKo: string;
  exampleEn: string;
  emoji: string;
};

export const SENTENCES: SentenceItem[] = [
  {
    id: "s1",
    ko: "오랜만에 나들이를 즐겼어요.",
    en: "I got to enjoy a day out for the first time in a while.",
    emoji: "🌞",
  },
  {
    id: "s2",
    ko: "이제 그만하자 / 마무리 짓죠.",
    en: "Let's call it a day.",
    emoji: "🌇",
  },
  {
    id: "s3",
    ko: "다음에 또 오면 되지요.",
    en: "We can come back another time.",
    emoji: "🗓️",
  },
];

export const EXPRESSIONS: ExpressionItem[] = [
  {
    id: "e1",
    word: "look (n.)",
    meaning: "표정",
    exampleKo: "이른 아침, 우리 셋은 심각한 표정으로 버스를 타고 서울로 향했어요.",
    exampleEn:
      "Early in the morning, the three of us headed to Seoul by bus with serious looks on our faces.",
    emoji: "😠",
  },
  {
    id: "e2",
    word: "involve",
    meaning: "포함하다 / 수반하다",
    exampleKo: "이 게임은 조끼를 입고, 레이저 총을 들고, 센서를 쏘는 것을 포함해요.",
    exampleEn:
      "The game involves wearing a vest, carrying a laser gun, and shooting sensors.",
    emoji: "🔫",
  },
  {
    id: "e3",
    word: "over and over again",
    meaning: "여러 번 반복하여",
    exampleKo:
      "저는 경기장을 뛰어다니며 레이저 총을 쐈고, 아이들과 어른들에게 여러 번 반복해서 미안하다고 말했어요.",
    exampleEn:
      "I ran all over the arena shooting my laser gun, saying 'sorry' to both kids and adults over and over again.",
    emoji: "🔁",
  },
  {
    id: "e4",
    word: "chase around",
    meaning: "~을 이리저리 쫓아다니다",
    exampleKo: "저는 내내 아들을 이리저리 쫓아다니며 방아쇠를 당겼어요.",
    exampleEn:
      "I spent the whole time chasing my son around and pulling the trigger.",
    emoji: "🏃",
  },
  {
    id: "e5",
    word: "Before I knew it",
    meaning: "어느새 / 나도 모르게",
    exampleKo: "어느새 제 얼굴에는 함박웃음이 번져 있었어요.",
    exampleEn: "Before I knew it, I had a huge smile on my face.",
    emoji: "😄",
  },
  {
    id: "e6",
    word: "be in the mood for",
    meaning: "~할 기분이다 / ~이 당기다",
    exampleKo: "그럼 뭐 좀 먹으러 가자. 너는 뭐가 당기니?",
    exampleEn: "Then let's go grab a bite. What are you in the mood for?",
    emoji: "🍕",
  },
];

export const FPS = 30;

const sec = (s: number) => Math.round(s * FPS);

// Padding (frames)
const PAD_AFTER_KO = sec(2.6); // "think in English" gap after the Korean audio
const PAD_AFTER_EN = sec(1.2); // hold after the English audio
const PAD_CLIP = sec(0.5); // small gap between text appearing and audio start

export type Segment = {
  kind: "intro" | "header" | "sentence" | "expression" | "outro";
  from: number;
  duration: number;
  // for sentence/expression segments
  item?: SentenceItem | ExpressionItem;
  index?: number;
  total?: number;
  koAudioAt: number;
  enAudioAt?: number;
  enRevealAt?: number; // frame (relative) when English is revealed
  audioId?: string;
  headerTitle?: string;
  headerSub?: string;
};

export const buildTimeline = (): { segments: Segment[]; totalFrames: number } => {
  const segments: Segment[] = [];
  let cursor = 0;

  // Intro
  const introDur = PAD_CLIP + sec(DUR.intro_ko) + sec(1.0);
  segments.push({
    kind: "intro",
    from: cursor,
    duration: introDur,
    koAudioAt: PAD_CLIP,
    audioId: "intro_ko",
  });
  cursor += introDur;

  // Header: 통암기문장
  const header1Dur = sec(2.2);
  segments.push({
    kind: "header",
    from: cursor,
    duration: header1Dur,
    koAudioAt: 0,
    headerTitle: "통암기문장",
    headerSub: "Full Memorization Sentences",
  });
  cursor += header1Dur;

  SENTENCES.forEach((item, i) => {
    const koLen = sec(DUR[`${item.id}_ko`]);
    const enLen = sec(DUR[`${item.id}_en`]);
    const enRevealAt = PAD_CLIP + koLen + PAD_AFTER_KO;
    const dur = enRevealAt + PAD_CLIP + enLen + PAD_AFTER_EN;
    segments.push({
      kind: "sentence",
      from: cursor,
      duration: dur,
      item,
      index: i,
      total: SENTENCES.length,
      koAudioAt: PAD_CLIP,
      enRevealAt,
      enAudioAt: enRevealAt + PAD_CLIP,
    });
    cursor += dur;
  });

  // Header: 주요 표현
  const header2Dur = sec(2.2);
  segments.push({
    kind: "header",
    from: cursor,
    duration: header2Dur,
    koAudioAt: 0,
    headerTitle: "주요 표현",
    headerSub: "Main Expressions",
  });
  cursor += header2Dur;

  EXPRESSIONS.forEach((item, i) => {
    const koLen = sec(DUR[`${item.id}_ko`]);
    const enLen = sec(DUR[`${item.id}_en`]);
    const enRevealAt = PAD_CLIP + koLen + PAD_AFTER_KO;
    const dur = enRevealAt + PAD_CLIP + enLen + PAD_AFTER_EN;
    segments.push({
      kind: "expression",
      from: cursor,
      duration: dur,
      item,
      index: i,
      total: EXPRESSIONS.length,
      koAudioAt: PAD_CLIP,
      enRevealAt,
      enAudioAt: enRevealAt + PAD_CLIP,
    });
    cursor += dur;
  });

  // Outro
  const outroDur = PAD_CLIP + sec(DUR.outro_ko) + sec(1.5);
  segments.push({
    kind: "outro",
    from: cursor,
    duration: outroDur,
    koAudioAt: PAD_CLIP,
    audioId: "outro_ko",
  });
  cursor += outroDur;

  return { segments, totalFrames: cursor };
};
