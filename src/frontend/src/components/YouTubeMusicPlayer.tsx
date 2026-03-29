import { Music, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";

declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: () => void;
  }
}

const VIDEO_ID = "YzHfz_SZkdw";

export default function YouTubeMusicPlayer() {
  const playerRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isMuted, setIsMuted] = useState(true);
  const [isReady, setIsReady] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);

  useEffect(() => {
    if (!window.YT) {
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      const firstScriptTag = document.getElementsByTagName("script")[0];
      firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);
    }

    const initPlayer = () => {
      if (!containerRef.current) return;
      playerRef.current = new window.YT.Player(containerRef.current, {
        videoId: VIDEO_ID,
        playerVars: {
          autoplay: 1,
          mute: 1,
          loop: 1,
          playlist: VIDEO_ID,
          controls: 0,
          showinfo: 0,
          rel: 0,
          modestbranding: 1,
        },
        events: {
          onReady: (event: any) => {
            setIsReady(true);
            event.target.mute();
            event.target.playVideo();
            setTimeout(() => {
              try {
                event.target.unMute();
                event.target.setVolume(60);
                setIsMuted(false);
              } catch {
                setShowPrompt(true);
              }
            }, 1000);
          },
          onStateChange: (event: any) => {
            if (event.data === window.YT.PlayerState.ENDED) {
              event.target.playVideo();
            }
          },
          onError: () => {
            setShowPrompt(true);
          },
        },
      });
    };

    if (window.YT?.Player) {
      initPlayer();
    } else {
      window.onYouTubeIframeAPIReady = () => {
        initPlayer();
      };
    }

    return () => {
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {}
      }
    };
  }, []);

  const toggleMute = () => {
    if (!playerRef.current || !isReady) {
      setShowPrompt(false);
      return;
    }
    try {
      if (isMuted) {
        playerRef.current.unMute();
        playerRef.current.setVolume(60);
        playerRef.current.playVideo();
        setIsMuted(false);
        setShowPrompt(false);
      } else {
        playerRef.current.mute();
        setIsMuted(true);
      }
    } catch {}
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2">
      {showPrompt && (
        <button
          type="button"
          onClick={toggleMute}
          className="bg-rose-600 text-white text-sm px-4 py-2 rounded-full shadow-lg animate-bounce font-medium flex items-center gap-2 hover:bg-rose-700 transition-colors"
        >
          <Music size={16} />
          Tap to play music 🎵
        </button>
      )}
      <button
        type="button"
        onClick={toggleMute}
        className="w-12 h-12 rounded-full bg-rose-600 text-white shadow-xl flex items-center justify-center hover:bg-rose-700 transition-all hover:scale-110 border-2 border-rose-300"
        title={isMuted ? "Unmute music" : "Mute music"}
      >
        {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
      </button>
      <div
        ref={containerRef}
        style={{
          position: "absolute",
          width: "1px",
          height: "1px",
          opacity: 0,
          pointerEvents: "none",
          overflow: "hidden",
        }}
      />
    </div>
  );
}
