import { useCallback, useEffect, useRef, useState } from "react";

// ─── Types ───────────────────────────────────────────────────────────────────
type Screen = 1 | 2 | 3 | 4;
type AnimState = "entering" | "visible" | "exiting";
type Response = "haan" | "nahi" | null;

// ─── Nahi messages ───────────────────────────────────────────────────────────
const NAHI_MESSAGES = [
  "Achha… itna gussa ho aap mujhse? 🥺",
  "Thoda sa bhi chance nahi denge aap? 😔",
  "Main sach me try kar raha hu sab theek karne ka… 💔",
  "Ek baar meri baat sun lo na JANVUU ji… please 🙏",
  "Aapko khona nahi chahta… 😢",
  "Galti ho gayi… par dil se sorry hu… 🥺",
  "Bas ek chhota sa chance de do na… 💖",
  "Aap bina sab adhura lagta hai… 😞",
  "Last time pooch raha hu… maaf kar doge na JANVUU ji? ❤️",
];

// ─── Floating Hearts (static config — no index key) ───────────────────────────
type HeartConfig = {
  id: string;
  emoji: string;
  left: number;
  duration: number;
  delay: number;
  drift: number;
  size: number;
};

const HEART_CONFIGS: HeartConfig[] = [
  {
    id: "ha",
    emoji: "❤️",
    left: 4,
    duration: 7,
    delay: 0,
    drift: -30,
    size: 14,
  },
  {
    id: "hb",
    emoji: "💕",
    left: 10,
    duration: 8.3,
    delay: 0.9,
    drift: -13,
    size: 17,
  },
  {
    id: "hc",
    emoji: "🩷",
    left: 16,
    duration: 9.6,
    delay: 1.8,
    drift: 4,
    size: 20,
  },
  {
    id: "hd",
    emoji: "💗",
    left: 23,
    duration: 7,
    delay: 2.7,
    drift: 21,
    size: 14,
  },
  {
    id: "he",
    emoji: "❤️",
    left: 30,
    duration: 8.3,
    delay: 3.6,
    drift: -17,
    size: 17,
  },
  {
    id: "hf",
    emoji: "💕",
    left: 36,
    duration: 9.6,
    delay: 4.5,
    drift: 0,
    size: 20,
  },
  {
    id: "hg",
    emoji: "🩷",
    left: 42,
    duration: 7,
    delay: 5.4,
    drift: 17,
    size: 14,
  },
  {
    id: "hh",
    emoji: "💗",
    left: 49,
    duration: 8.3,
    delay: 6.3,
    drift: -4,
    size: 17,
  },
  {
    id: "hi",
    emoji: "❤️",
    left: 55,
    duration: 9.6,
    delay: 7.2,
    drift: -21,
    size: 20,
  },
  {
    id: "hj",
    emoji: "💕",
    left: 61,
    duration: 7,
    delay: 8.1,
    drift: 13,
    size: 14,
  },
  {
    id: "hk",
    emoji: "🩷",
    left: 68,
    duration: 8.3,
    delay: 9.0,
    drift: 30,
    size: 17,
  },
  {
    id: "hl",
    emoji: "💗",
    left: 74,
    duration: 9.6,
    delay: 0.4,
    drift: -8,
    size: 20,
  },
  {
    id: "hm",
    emoji: "❤️",
    left: 80,
    duration: 7,
    delay: 1.3,
    drift: 8,
    size: 14,
  },
  {
    id: "hn",
    emoji: "💕",
    left: 86,
    duration: 8.3,
    delay: 2.2,
    drift: -25,
    size: 17,
  },
  {
    id: "ho",
    emoji: "🩷",
    left: 92,
    duration: 9.6,
    delay: 3.1,
    drift: 25,
    size: 20,
  },
];

function FloatingHearts() {
  return (
    <div aria-hidden="true">
      {HEART_CONFIGS.map((cfg) => (
        <span
          key={cfg.id}
          className="heart-float"
          style={
            {
              left: `${cfg.left}%`,
              animationDuration: `${cfg.duration}s`,
              animationDelay: `${cfg.delay}s`,
              fontSize: `${cfg.size}px`,
              "--drift": `${cfg.drift}px`,
            } as React.CSSProperties
          }
        >
          {cfg.emoji}
        </span>
      ))}
    </div>
  );
}

// ─── YouTube audio background ─────────────────────────────────────────────────
function YouTubeAudio() {
  const [muted, setMuted] = useState(true);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const sendCommand = useCallback((func: string) => {
    iframeRef.current?.contentWindow?.postMessage(
      JSON.stringify({ event: "command", func, args: "" }),
      "*",
    );
  }, []);

  const toggleMute = () => {
    if (muted) {
      sendCommand("unMute");
      sendCommand("playVideo");
    } else {
      sendCommand("mute");
    }
    setMuted((m) => !m);
  };

  return (
    <>
      <iframe
        ref={iframeRef}
        src="https://www.youtube.com/embed/ALa47qzoN9M?autoplay=1&mute=1&loop=1&playlist=ALa47qzoN9M&controls=0&showinfo=0&rel=0&iv_load_policy=3&modestbranding=1&enablejsapi=1"
        allow="autoplay; encrypted-media"
        title="bg-music"
        style={{
          position: "fixed",
          top: "-9999px",
          left: "-9999px",
          width: "1px",
          height: "1px",
          border: "none",
          pointerEvents: "none",
        }}
      />
      <button
        type="button"
        onClick={toggleMute}
        aria-label={muted ? "Unmute music" : "Mute music"}
        data-ocid="music.toggle"
        title={muted ? "Music unmute karein" : "Music mute karein"}
        style={{
          position: "fixed",
          bottom: "1.25rem",
          right: "1.25rem",
          zIndex: 100,
          width: "44px",
          height: "44px",
          borderRadius: "50%",
          background: "rgba(255,255,255,0.82)",
          border: "1.5px solid rgba(244, 143, 177, 0.5)",
          boxShadow: "0 2px 12px rgba(220,80,120,0.2)",
          fontSize: "20px",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backdropFilter: "blur(8px)",
          transition: "transform 0.15s ease",
        }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLButtonElement).style.transform = "scale(1.1)";
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLButtonElement).style.transform = "scale(1)";
        }}
      >
        {muted ? "🔇" : "🔊"}
      </button>
    </>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function ApologyPage() {
  const [screen, setScreen] = useState<Screen>(1);
  const [animState, setAnimState] = useState<AnimState>("visible");
  const [response, setResponse] = useState<Response>(null);
  const [wobble, setWobble] = useState(false);
  const [nahiCount, setNahiCount] = useState(0);
  const [nahiMsgVisible, setNahiMsgVisible] = useState(false);
  const [currentNahiMsg, setCurrentNahiMsg] = useState("");

  const goToScreen = (next: Screen, slow = false) => {
    setAnimState("exiting");
    setTimeout(
      () => {
        setScreen(next);
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            setAnimState("visible");
          });
        });
      },
      slow ? 500 : 380,
    );
  };

  const handleNahi = () => {
    if (nahiCount >= NAHI_MESSAGES.length) return;
    const nextCount = nahiCount + 1;
    setNahiCount(nextCount);
    setResponse("nahi");
    setWobble(true);
    setTimeout(() => setWobble(false), 700);

    // Fade out old message, then fade in new
    setNahiMsgVisible(false);
    setTimeout(() => {
      setCurrentNahiMsg(NAHI_MESSAGES[nextCount - 1]);
      setNahiMsgVisible(true);
    }, 250);
  };

  useEffect(() => {
    setAnimState("visible");
  }, []);

  const screenClass =
    animState === "visible"
      ? "screen-visible"
      : animState === "exiting"
        ? "screen-exit"
        : "screen-enter";

  return (
    <div
      className="page-bg"
      style={{
        minHeight: "100vh",
        position: "relative",
        overflowX: "hidden",
      }}
    >
      <FloatingHearts />
      <YouTubeAudio />

      <div
        className={screenClass}
        key={screen}
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "2rem 1rem",
          position: "relative",
          zIndex: 10,
        }}
      >
        {screen === 1 && <Screen1 onNext={() => goToScreen(2)} />}
        {screen === 2 && <Screen2 onNext={() => goToScreen(3)} />}
        {screen === 3 && <Screen3 onNext={() => goToScreen(4, true)} />}
        {screen === 4 && (
          <Screen4
            response={response}
            wobble={wobble}
            nahiCount={nahiCount}
            nahiMsgVisible={nahiMsgVisible}
            currentNahiMsg={currentNahiMsg}
            onHaan={() => setResponse("haan")}
            onNahi={handleNahi}
          />
        )}
      </div>

      <footer
        style={{
          position: "relative",
          zIndex: 10,
          textAlign: "center",
          padding: "1rem",
          fontSize: "0.75rem",
          color: "oklch(0.65 0.08 345)",
          opacity: 0.7,
        }}
      >
        © {new Date().getFullYear()}. Built with love using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: "oklch(0.6 0.18 355)", textDecoration: "underline" }}
        >
          caffeine.ai
        </a>
      </footer>
    </div>
  );
}

// ─── Screen 1 ─────────────────────────────────────────────────────────────────
function Screen1({ onNext }: { onNext: () => void }) {
  return (
    <div style={{ textAlign: "center", maxWidth: "480px", width: "100%" }}>
      <div className="fade-up">
        <span style={{ fontSize: "3.5rem" }} className="pulse-heart">
          💌
        </span>
      </div>
      <h1
        className="fade-up fade-up-d1"
        style={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontSize: "clamp(1.6rem, 5vw, 2.2rem)",
          fontWeight: 700,
          color: "oklch(0.42 0.16 345)",
          lineHeight: 1.35,
          margin: "1.25rem 0 0.75rem",
        }}
      >
        Are you sure aap ye open karna chahte ho? 😌
      </h1>
      <p
        className="fade-up fade-up-d2"
        style={{
          fontFamily: "'Lato', sans-serif",
          fontSize: "1.05rem",
          color: "oklch(0.58 0.1 345)",
          marginBottom: "2rem",
          fontStyle: "italic",
        }}
      >
        JANVUU ji... ek baar soch lo 😊
      </p>
      <div className="fade-up fade-up-d3">
        <button
          type="button"
          className="apology-btn btn-rose"
          onClick={onNext}
          data-ocid="screen1.primary_button"
        >
          Open My Heart ❤️
        </button>
      </div>
    </div>
  );
}

// ─── Screen 2 ─────────────────────────────────────────────────────────────────
function Screen2({ onNext }: { onNext: () => void }) {
  return (
    <div style={{ textAlign: "center", maxWidth: "480px", width: "100%" }}>
      <div className="fade-up">
        <span style={{ fontSize: "3rem" }}>😏</span>
      </div>
      <h1
        className="fade-up fade-up-d1"
        style={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontSize: "clamp(1.6rem, 5vw, 2.1rem)",
          fontWeight: 700,
          color: "oklch(0.42 0.16 345)",
          lineHeight: 1.35,
          margin: "1.25rem 0 0.75rem",
        }}
      >
        Ek baar open kiya to wapas nahi ja paoge 😏
      </h1>
      <p
        className="fade-up fade-up-d2"
        style={{
          fontFamily: "'Lato', sans-serif",
          fontSize: "1.05rem",
          color: "oklch(0.58 0.1 345)",
          marginBottom: "2rem",
          fontStyle: "italic",
        }}
      >
        Aap sure ho JANVUU ji? 👀
      </p>
      <div className="fade-up fade-up-d3">
        <button
          type="button"
          className="apology-btn btn-rose"
          onClick={onNext}
          data-ocid="screen2.primary_button"
        >
          Still Curious 👀
        </button>
      </div>
    </div>
  );
}

// ─── Screen 3 ─────────────────────────────────────────────────────────────────
function Screen3({ onNext }: { onNext: () => void }) {
  return (
    <div style={{ textAlign: "center", maxWidth: "480px", width: "100%" }}>
      <div className="fade-up">
        <span style={{ fontSize: "3rem" }}>💔</span>
      </div>
      <h1
        className="fade-up fade-up-d1"
        style={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontSize: "clamp(1.5rem, 5vw, 2rem)",
          fontWeight: 700,
          color: "oklch(0.42 0.16 345)",
          lineHeight: 1.35,
          margin: "1.25rem 0 0.75rem",
        }}
      >
        Ab seriously… mujhe aapse kuch important kehna hai 💔
      </h1>
      <p
        className="fade-up fade-up-d2"
        style={{
          fontFamily: "'Lato', sans-serif",
          fontSize: "1.05rem",
          color: "oklch(0.58 0.1 345)",
          marginBottom: "2rem",
          fontStyle: "italic",
        }}
      >
        Please ek baar padh lo JANVUU ji... 🙏
      </p>
      <div className="fade-up fade-up-d3">
        <button
          type="button"
          className="apology-btn btn-rose"
          onClick={onNext}
          data-ocid="screen3.primary_button"
        >
          Read ❤️
        </button>
      </div>
    </div>
  );
}

// ─── Screen 4 ─────────────────────────────────────────────────────────────────
function Screen4({
  response,
  wobble,
  nahiCount,
  nahiMsgVisible,
  currentNahiMsg,
  onHaan,
  onNahi,
}: {
  response: Response;
  wobble: boolean;
  nahiCount: number;
  nahiMsgVisible: boolean;
  currentNahiMsg: string;
  onHaan: () => void;
  onNahi: () => void;
}) {
  const nahiDone = nahiCount >= NAHI_MESSAGES.length;

  return (
    <div
      style={{
        width: "100%",
        maxWidth: "540px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "1.5rem",
        padding: "0 0.5rem",
      }}
    >
      <div className="fade-up" style={{ textAlign: "center" }}>
        <h1
          className="shimmer-text"
          style={{
            fontFamily: "'Playfair Display', Georgia, serif",
            fontSize: "clamp(2rem, 8vw, 3rem)",
            fontWeight: 800,
            letterSpacing: "0.02em",
            lineHeight: 1.2,
            marginBottom: "0.25rem",
          }}
        >
          JANVUU ji
        </h1>
        <span className="pulse-heart" style={{ fontSize: "2rem" }}>
          ❤️
        </span>
      </div>

      <div
        className="glass-card fade-up fade-up-d1"
        style={{
          borderRadius: "16px",
          padding: "1.75rem 1.5rem",
          width: "100%",
          lineHeight: 1.85,
        }}
        data-ocid="apology.card"
      >
        <p
          style={{
            fontFamily: "'Lato', sans-serif",
            fontSize: "clamp(0.92rem, 2.5vw, 1.02rem)",
            color: "oklch(0.38 0.1 345)",
            whiteSpace: "pre-line",
          }}
        >{`JANVUU ji,

Pata hai aap abhi bahut naraaz hain mujhse...
Aur aapka naraaz hona bilkul sahi hai.

Main galat tha. Jo bhi hua, usme meri galti thi.
Koi bahana nahi, koi justification nahi.
Bas ek saccha, dil se maafi.

Aap mere liye sirf ek naam nahi ho...
Aap meri khushi ho, meri shanti ho, mera sab kuch ho.

Aap mere liye bohot important ho.
Aapke bina sab kuch empty lagta hai.
Main aapse dil se maafi chahta hu. 💔

Aapke bina zindagi mein jo kami aati hai,
wo koi aur nahi bhar sakta.
Aap is zindagi mein bahut khaas ho mere liye.

Main vaada karta hu — aapko phir kabhi hurt nahi karunga.
Sirf ek baar, maaf kar dijiye JANVUU ji. 🥺`}</p>
      </div>

      <div
        className="romantic-divider fade-up fade-up-d2"
        style={{ width: "100%", fontSize: "1.1rem" }}
      >
        🌸
      </div>

      <p
        className="fade-up fade-up-d3"
        style={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontSize: "clamp(1.25rem, 4vw, 1.6rem)",
          fontWeight: 700,
          color: "oklch(0.44 0.18 350)",
          textAlign: "center",
        }}
        data-ocid="apology.final_question"
      >
        Kya aap mujhe maaf karoge? 🥺
      </p>

      <div
        className="fade-up fade-up-d4"
        style={{
          display: "flex",
          gap: "1rem",
          flexWrap: "wrap",
          justifyContent: "center",
        }}
      >
        <button
          type="button"
          className={`apology-btn btn-green${nahiDone ? " haan-pulse" : ""}`}
          onClick={onHaan}
          data-ocid="apology.haan_button"
        >
          Haan 😊
        </button>
        <button
          type="button"
          className={`apology-btn btn-soft-red${wobble ? " wobble-btn" : ""}${nahiDone ? " nahi-faded" : ""}`}
          onClick={!nahiDone ? onNahi : undefined}
          disabled={nahiDone}
          data-ocid="apology.nahi_button"
          style={{
            cursor: nahiDone ? "not-allowed" : undefined,
          }}
        >
          Nahi 😒
        </button>
      </div>

      {/* 9-step Nahi emotional message */}
      {nahiCount > 0 && (
        <div
          className="response-appear"
          style={{
            background:
              "linear-gradient(135deg, rgba(248,187,208,0.6) 0%, rgba(252,228,236,0.7) 100%)",
            border: "1.5px solid rgba(244,143,177,0.45)",
            borderRadius: "12px",
            padding: "1rem 1.5rem",
            textAlign: "center",
            backdropFilter: "blur(8px)",
            width: "100%",
            minHeight: "70px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
          data-ocid="apology.nahi_message"
        >
          <p
            style={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontSize: "1.05rem",
              fontWeight: 600,
              color: "oklch(0.44 0.18 355)",
              opacity: nahiMsgVisible ? 1 : 0,
              transform: nahiMsgVisible ? "translateY(0)" : "translateY(8px)",
              transition: "opacity 0.3s ease, transform 0.3s ease",
              margin: 0,
            }}
          >
            {currentNahiMsg}
          </p>
        </div>
      )}

      {response === "haan" && (
        <div
          className="response-appear"
          data-ocid="apology.success_state"
          style={{
            background:
              "linear-gradient(135deg, rgba(168,230,207,0.6) 0%, rgba(200,230,210,0.7) 100%)",
            border: "1.5px solid rgba(76,175,136,0.4)",
            borderRadius: "12px",
            padding: "1rem 1.5rem",
            textAlign: "center",
            backdropFilter: "blur(8px)",
          }}
        >
          <p
            style={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontSize: "1.15rem",
              fontWeight: 600,
              color: "oklch(0.38 0.14 155)",
            }}
          >
            Thank you JANVUU ji ❤️
          </p>
          <p
            style={{
              fontFamily: "'Lato', sans-serif",
              fontSize: "0.95rem",
              color: "oklch(0.45 0.1 155)",
              marginTop: "0.25rem",
            }}
          >
            Aapne dil khush kar diya! 🌸
          </p>
        </div>
      )}
    </div>
  );
}
