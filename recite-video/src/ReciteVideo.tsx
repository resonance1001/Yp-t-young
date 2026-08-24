import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  ExpressionItem,
  Segment,
  SentenceItem,
  buildTimeline,
} from "./data";

const IVORY = "#F8F5EE";
const BLUE = "#1E3A8A";
const RED = "#C0392B";
const GRAY = "#4A4A4A";

const fontCss = `
@font-face {
  font-family: 'Noto Sans KR';
  src: url('${staticFile("fonts/NotoSansKR.ttf")}') format('truetype');
  font-weight: 100 900;
}
`;

const Paper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill
    style={{
      backgroundColor: IVORY,
      fontFamily: "'Noto Sans KR', sans-serif",
      color: GRAY,
      backgroundImage:
        "repeating-linear-gradient(transparent, transparent 59px, rgba(30,58,138,0.08) 60px)",
    }}
  >
    <style>{fontCss}</style>
    {/* red margin line, notebook style */}
    <div
      style={{
        position: "absolute",
        left: 90,
        top: 0,
        bottom: 0,
        width: 3,
        backgroundColor: "rgba(192,57,43,0.25)",
      }}
    />
    {children}
  </AbsoluteFill>
);

const FadeUp: React.FC<{
  delay?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ delay = 0, children, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - delay, fps, config: { damping: 200 } });
  return (
    <div
      style={{
        opacity: s,
        transform: `translateY(${interpolate(s, [0, 1], [30, 0])}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

const Badge: React.FC<{ text: string; color: string }> = ({ text, color }) => (
  <div
    style={{
      display: "inline-block",
      padding: "8px 34px",
      borderRadius: 999,
      border: `4px solid ${color}`,
      color,
      fontSize: 36,
      fontWeight: 700,
      backgroundColor: "rgba(255,255,255,0.7)",
    }}
  >
    {text}
  </div>
);

const IntroScene: React.FC = () => {
  return (
    <Paper>
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          textAlign: "center",
          gap: 30,
        }}
      >
        <FadeUp>
          <div style={{ fontSize: 44, fontWeight: 700, color: RED }}>
            ⭐ 2026년 8월 25일 입트영 ⭐
          </div>
        </FadeUp>
        <FadeUp delay={8}>
          <div style={{ fontSize: 96, fontWeight: 900, color: BLUE, lineHeight: 1.25 }}>
            통암기문장 및<br />주요표현
          </div>
        </FadeUp>
        <FadeUp delay={16}>
          <div
            style={{
              marginTop: 20,
              fontSize: 40,
              fontWeight: 700,
              color: GRAY,
              border: `3px dashed ${RED}`,
              borderRadius: 20,
              padding: "18px 44px",
              backgroundColor: "rgba(255,255,255,0.75)",
            }}
          >
            🇰🇷 한국어를 먼저 듣고 → 🇺🇸 영어로 말해 보세요!
          </div>
        </FadeUp>
      </AbsoluteFill>
    </Paper>
  );
};

const HeaderScene: React.FC<{ title: string; sub: string }> = ({ title, sub }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  return (
    <Paper>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <div
          style={{
            transform: `scale(${s})`,
            textAlign: "center",
            border: `6px solid ${RED}`,
            borderRadius: 40,
            padding: "50px 110px",
            backgroundColor: "rgba(255,255,255,0.8)",
          }}
        >
          <div style={{ fontSize: 100, fontWeight: 900, color: BLUE }}>{title}</div>
          <div style={{ fontSize: 42, fontWeight: 700, color: RED, marginTop: 14 }}>
            {sub}
          </div>
        </div>
      </AbsoluteFill>
    </Paper>
  );
};

const ThinkPrompt: React.FC<{ from: number; until: number }> = ({ from, until }) => {
  const frame = useCurrentFrame();
  if (frame < from || frame >= until) return null;
  const pulse = 1 + 0.03 * Math.sin(((frame - from) / 30) * Math.PI * 2);
  return (
    <div
      style={{
        marginTop: 40,
        fontSize: 44,
        fontWeight: 700,
        color: RED,
        transform: `scale(${pulse})`,
      }}
    >
      🤔 영어로 말해 보세요…
    </div>
  );
};

const SentenceScene: React.FC<{ seg: Segment }> = ({ seg }) => {
  const frame = useCurrentFrame();
  const item = seg.item as SentenceItem;
  const revealed = frame >= (seg.enRevealAt ?? 0);
  return (
    <Paper>
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          textAlign: "center",
          padding: "0 160px",
          gap: 36,
        }}
      >
        <FadeUp>
          <Badge text={`통암기문장 ${(seg.index ?? 0) + 1} / ${seg.total}`} color={RED} />
        </FadeUp>
        <FadeUp delay={4}>
          <div style={{ fontSize: 110 }}>{item.emoji}</div>
        </FadeUp>
        <FadeUp delay={8}>
          <div
            style={{
              fontSize: 76,
              fontWeight: 900,
              color: BLUE,
              lineHeight: 1.35,
            }}
          >
            {item.ko}
          </div>
        </FadeUp>
        {!revealed ? (
          <ThinkPrompt from={seg.koAudioAt + 20} until={seg.enRevealAt ?? 0} />
        ) : (
          <FadeUp
            delay={seg.enRevealAt ?? 0}
            style={{
              borderTop: `4px solid ${RED}`,
              paddingTop: 36,
              width: "100%",
            }}
          >
            <div
              style={{
                fontSize: 66,
                fontWeight: 700,
                color: RED,
                lineHeight: 1.35,
              }}
            >
              {item.en}
            </div>
          </FadeUp>
        )}
      </AbsoluteFill>
    </Paper>
  );
};

const ExpressionScene: React.FC<{ seg: Segment }> = ({ seg }) => {
  const frame = useCurrentFrame();
  const item = seg.item as ExpressionItem;
  const revealed = frame >= (seg.enRevealAt ?? 0);
  return (
    <Paper>
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          textAlign: "center",
          padding: "0 140px",
          gap: 28,
        }}
      >
        <FadeUp>
          <Badge
            text={`주요 표현 ${(seg.index ?? 0) + 1} / ${seg.total}`}
            color={BLUE}
          />
        </FadeUp>
        <FadeUp delay={4}>
          <div style={{ fontSize: 90 }}>{item.emoji}</div>
        </FadeUp>
        <FadeUp delay={8}>
          <div style={{ fontSize: 62, fontWeight: 900, color: BLUE }}>
            {item.meaning}
          </div>
        </FadeUp>
        <FadeUp delay={12}>
          <div
            style={{
              fontSize: 50,
              fontWeight: 700,
              color: GRAY,
              lineHeight: 1.4,
            }}
          >
            {item.exampleKo}
          </div>
        </FadeUp>
        {!revealed ? (
          <ThinkPrompt from={seg.koAudioAt + 20} until={seg.enRevealAt ?? 0} />
        ) : (
          <FadeUp
            delay={seg.enRevealAt ?? 0}
            style={{
              borderTop: `4px solid ${RED}`,
              paddingTop: 30,
              width: "100%",
            }}
          >
            <div
              style={{
                fontSize: 58,
                fontWeight: 900,
                color: RED,
                marginBottom: 16,
              }}
            >
              {item.word}
            </div>
            <div
              style={{
                fontSize: 46,
                fontWeight: 700,
                color: RED,
                lineHeight: 1.4,
              }}
            >
              {item.exampleEn}
            </div>
          </FadeUp>
        )}
      </AbsoluteFill>
    </Paper>
  );
};

const OutroScene: React.FC = () => (
  <Paper>
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        textAlign: "center",
        gap: 34,
      }}
    >
      <FadeUp>
        <div style={{ fontSize: 110 }}>🎉</div>
      </FadeUp>
      <FadeUp delay={6}>
        <div style={{ fontSize: 84, fontWeight: 900, color: BLUE }}>
          오늘의 문장, 소리 내어<br />여러 번 반복해 보세요!
        </div>
      </FadeUp>
      <FadeUp delay={14}>
        <div style={{ fontSize: 44, fontWeight: 700, color: RED }}>
          Practice over and over again! 수고하셨습니다 👏
        </div>
      </FadeUp>
    </AbsoluteFill>
  </Paper>
);

export const ReciteVideo: React.FC = () => {
  const { segments } = buildTimeline();
  return (
    <AbsoluteFill style={{ backgroundColor: IVORY }}>
      {segments.map((seg, i) => (
        <Sequence key={i} from={seg.from} durationInFrames={seg.duration}>
          {seg.kind === "intro" && (
            <>
              <IntroScene />
              <Sequence from={seg.koAudioAt}>
                <Audio src={staticFile("audio/intro_ko.wav")} />
              </Sequence>
            </>
          )}
          {seg.kind === "header" && (
            <HeaderScene title={seg.headerTitle ?? ""} sub={seg.headerSub ?? ""} />
          )}
          {seg.kind === "sentence" && (
            <>
              <SentenceScene seg={seg} />
              <Sequence from={seg.koAudioAt}>
                <Audio src={staticFile(`audio/${seg.item!.id}_ko.wav`)} />
              </Sequence>
              <Sequence from={seg.enAudioAt}>
                <Audio src={staticFile(`audio/${seg.item!.id}_en.wav`)} />
              </Sequence>
            </>
          )}
          {seg.kind === "expression" && (
            <>
              <ExpressionScene seg={seg} />
              <Sequence from={seg.koAudioAt}>
                <Audio src={staticFile(`audio/${seg.item!.id}_ko.wav`)} />
              </Sequence>
              <Sequence from={seg.enAudioAt}>
                <Audio src={staticFile(`audio/${seg.item!.id}_en.wav`)} />
              </Sequence>
            </>
          )}
          {seg.kind === "outro" && (
            <>
              <OutroScene />
              <Sequence from={seg.koAudioAt}>
                <Audio src={staticFile("audio/outro_ko.wav")} />
              </Sequence>
            </>
          )}
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
