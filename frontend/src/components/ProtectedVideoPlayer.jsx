import { forwardRef, useEffect, useState } from "react";

/*
  Screenshot / capture deterrence layer.
  Browsers cannot block OS-level screenshots or a second camera pointed at
  the screen — there is no fully reliable web solution. This component
  stacks the best available deterrents instead:
    1. Disables right-click, drag, download button, and text selection on the player.
    2. Pauses playback and shows a blocking overlay when the tab/window loses
       focus (catches most screen-recording tool switches and the native
       macOS/Windows screenshot UI, which steals focus).
    3. Listens for the PrintScreen key (Windows) and blurs/pauses on it.
    4. Renders a moving, semi-transparent watermark (viewer name/email) so any
       frame that *does* get captured is traceable back to the account.
*/
const ProtectedVideoPlayer = forwardRef(function ProtectedVideoPlayer(
  { src, poster, userLabel, onTimeUpdate, onLoadedMetadata, onPlay, onPause },
  ref
) {
  const [paused, setPaused] = useState(false);
  const [pauseReason, setPauseReason] = useState("");
  const [wmPos, setWmPos] = useState({ top: "12%", left: "8%" });

  useEffect(() => {
    const pauseWithReason = (reason) => {
      ref.current?.pause();
      setPaused(true);
      setPauseReason(reason);
    };

    const handleVisibility = () => {
      if (document.hidden) pauseWithReason("Playback paused — tab lost focus.");
    };
    const handleBlur = () => pauseWithReason("Playback paused — window lost focus.");
    const handleKey = (e) => {
      if (e.key === "PrintScreen") {
        navigator.clipboard?.writeText("").catch(() => {});
        pauseWithReason("Screenshot key detected — playback paused.");
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("blur", handleBlur);
    window.addEventListener("keyup", handleKey);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("blur", handleBlur);
      window.removeEventListener("keyup", handleKey);
    };
  }, [ref]);

  useEffect(() => {
    const id = setInterval(() => {
      setWmPos({
        top: `${10 + Math.random() * 70}%`,
        left: `${5 + Math.random() * 75}%`,
      });
    }, 4000);
    return () => clearInterval(id);
  }, []);

  const resume = () => {
    setPaused(false);
    ref.current?.play();
  };

  return (
    <div className="player-shell" onContextMenu={(e) => e.preventDefault()}>
      <video
        ref={ref}
        src={src}
        poster={poster}
        controls
        controlsList="nodownload noremoteplayback"
        disablePictureInPicture
        onTimeUpdate={onTimeUpdate}
        onLoadedMetadata={onLoadedMetadata}
        onPlay={onPlay}
        onPause={onPause}
        onDragStart={(e) => e.preventDefault()}
        style={{ userSelect: "none" }}
      />
      <div className="watermark" style={wmPos}>{userLabel}</div>
      {paused && pauseReason && (
        <div className="protect-overlay">
          <div>
            <p>{pauseReason}</p>
            <button className="btn btn-amber btn-sm" onClick={resume}>Resume watching</button>
          </div>
        </div>
      )}
    </div>
  );
});

export default ProtectedVideoPlayer;
