import { useEffect, useRef, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import { api } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import ProtectedVideoPlayer from "../components/ProtectedVideoPlayer.jsx";
import BookmarkRail from "../components/BookmarkRail.jsx";
import { formatTime } from "../utils/format.js";
import HotMomentsHeatmap from "../components/HotMomentsHeatmap.jsx";

export default function Watch() {
  const { id } = useParams();
  const { token, user } = useAuth();
  const videoRef = useRef(null);
  const [hotMoments, setHotMoments] = useState({ buckets: [], bucketSize: 15 });
  const [video, setVideo] = useState(null);
  const [bookmarks, setBookmarks] = useState([]);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [activeId, setActiveId] = useState(null);
  const [newName, setNewName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const progressRef = useRef({ last: 0 });

  useEffect(() => {
    (async () => {
      try {
        const [v, bms, progress] = await Promise.all([
          api.getVideo(id, token),
          api.getBookmarks(id, token),
          api.getProgress(id, token),
        ]);
        api.getHotMoments(id, token).then(setHotMoments).catch(() => {});
        setVideo(v);
        
        setBookmarks(bms);
        // resume from last watched position once metadata loads
        progressRef.current.resumeAt = progress?.lastPosition || 0;
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [id, token]);

  const handleLoadedMetadata = () => {
    const el = videoRef.current;
    if (!el) return;
    setDuration(el.duration || 0);
    if (progressRef.current.resumeAt > 1) {
      el.currentTime = progressRef.current.resumeAt;
    }
  };

  const handleTimeUpdate = () => {
    const el = videoRef.current;
    if (!el) return;
    setCurrentTime(el.currentTime);

    // Save progress roughly every 5 seconds of playback
    if (Math.abs(el.currentTime - progressRef.current.last) > 5) {
      progressRef.current.last = el.currentTime;
      const pct = duration > 0 ? (el.currentTime / duration) * 100 : 0;
      api
        .saveProgress({ videoId: id, lastPosition: el.currentTime, percentWatched: pct }, token)
        .catch(() => {});
    }
  };

  const seekTo = useCallback((seconds) => {
    const el = videoRef.current;
    if (!el) return;
    el.currentTime = seconds;
    el.play();
  }, []);

  const addBookmark = async () => {
    const el = videoRef.current;
    if (!el) return;
    try {
      const bm = await api.addBookmark(
        { videoId: id, name: newName.trim(), timestamp: el.currentTime },
        token
      );
      setBookmarks((prev) => [...prev, bm].sort((a, b) => a.timestamp - b.timestamp));
      setNewName("");
    } catch (err) {
      setError(err.message);
    }
  };

  const deleteBookmark = async (bmId) => {
    try {
      await api.deleteBookmark(bmId, token);
      setBookmarks((prev) => prev.filter((b) => b._id !== bmId));
    } catch (err) {
      setError(err.message);
    }
  };

  const renameBookmark = async (bmId, name) => {
    try {
      const updated = await api.updateBookmark(bmId, { name }, token);
      setBookmarks((prev) => prev.map((b) => (b._id === bmId ? updated : b)));
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <div className="container loading">Loading video…</div>;
  if (error && !video) return <div className="container error-msg">{error}</div>;
  if (!video) return null;

  return (
    <div className="container">
      <div className="watch-layout">
        <div>
          <ProtectedVideoPlayer
            ref={videoRef}
            src={video.url}
            poster={video.thumbnail}
            userLabel={`${user?.name || "viewer"} · ${user?.email || ""}`}
            onLoadedMetadata={handleLoadedMetadata}
            onTimeUpdate={handleTimeUpdate}
          />

          <BookmarkRail
            duration={duration}
            currentTime={currentTime}
            bookmarks={bookmarks}
            onSeek={seekTo}
          />

          <div className="video-title-row">
            <div>
              <h1>{video.title}</h1>
              <p className="video-desc">{video.description}</p>
            </div>
            <button className="btn btn-amber" onClick={addBookmark}>
              + Bookmark at {formatTime(currentTime)}
            </button>
          </div>
        </div>

        <div className="bm-panel">
          <h2>Bookmarks</h2>
          <p className="bm-sub">{bookmarks.length} saved for this video</p>

          <div className="bm-add-row">
            <input
              placeholder="Name this bookmark (optional)"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addBookmark()}
            />
            <button className="btn btn-primary btn-sm" onClick={addBookmark}>Add</button>
          </div>

          <div className="bm-list">
            {bookmarks.length === 0 && (
              <div className="bm-empty">No bookmarks yet — add one at the current timestamp.</div>
            )}
            {bookmarks.map((bm) => (
              <div key={bm._id} className={`bm-item ${activeId === bm._id ? "active" : ""}`}>
                <div
                  className="bm-item-main"
                  onClick={() => {
                    setActiveId(bm._id);
                    seekTo(bm.timestamp);
                  }}
                >
                  <span className="bm-time">{formatTime(bm.timestamp)}</span>
                  <span className="bm-name">{bm.name || "Untitled bookmark"}</span>
                </div>
                <div className="bm-actions">
                  <button
                    title="Rename"
                    onClick={() => {
                      const name = prompt("Bookmark name", bm.name || "");
                      if (name !== null) renameBookmark(bm._id, name);
                    }}
                  >
                    ✎
                  </button>
                  <button title="Delete" onClick={() => deleteBookmark(bm._id)}>✕</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
