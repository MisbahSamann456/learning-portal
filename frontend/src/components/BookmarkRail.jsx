import { formatTime } from "../utils/format.js";

export default function BookmarkRail({ duration, currentTime, bookmarks, onSeek }) {
  const safeDuration = duration > 0 ? duration : 1;
  const playedPct = Math.min(100, (currentTime / safeDuration) * 100);

  return (
    <div className="bookmark-rail-wrap">
      <div className="rail-label">Bookmark rail — click a tab to jump</div>
      <div
        className="bookmark-rail"
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const ratio = (e.clientX - rect.left) / rect.width;
          onSeek(ratio * safeDuration);
        }}
      >
        <div className="rail-track" />
        <div className="rail-played" style={{ width: `${playedPct}%` }} />
        {bookmarks.map((bm) => {
          const left = Math.min(99, (bm.timestamp / safeDuration) * 100);
          return (
            <div
              key={bm._id}
              className="rail-tab"
              style={{ left: `${left}%` }}
              onClick={(e) => {
                e.stopPropagation();
                onSeek(bm.timestamp);
              }}
            >
              <span className="tooltip">
                {bm.name || "Bookmark"} · {formatTime(bm.timestamp)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
