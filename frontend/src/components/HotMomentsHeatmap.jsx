import { formatTime } from "../utils/format.js";

/*
  Renders a density strip showing which parts of the video other students
  bookmarked most often — a crowd-sourced "what mattered here" signal,
  computed server-side via a MongoDB aggregation pipeline (see
  backend/routes/analytics.js). Purely additive: works fine with zero data
  (renders nothing) so it never blocks a fresh video with no bookmarks yet.
*/
export default function HotMomentsHeatmap({ duration, buckets, bucketSize, onSeek }) {
  if (!buckets || buckets.length === 0) return null;

  const safeDuration = duration > 0 ? duration : 1;
  const maxCount = Math.max(...buckets.map((b) => b.count));

  return (
    <div className="heatmap-wrap">
      <div className="rail-label">Hot moments — where other students bookmarked most</div>
      <div className="heatmap-track">
        {buckets.map((b) => {
          const left = (b.bucketStart / safeDuration) * 100;
          const width = Math.max(0.6, (bucketSize / safeDuration) * 100);
          const intensity = b.count / maxCount; // 0..1
          return (
            <div
              key={b.bucketStart}
              className="heatmap-bar"
              title={`${b.studentCount} student${b.studentCount > 1 ? "s" : ""} bookmarked near ${formatTime(
                b.bucketStart
              )}`}
              style={{
                left: `${left}%`,
                width: `${width}%`,
                opacity: 0.25 + intensity * 0.75,
                height: `${30 + intensity * 70}%`,
              }}
              onClick={() => onSeek(b.bucketStart)}
            />
          );
        })}
      </div>
    </div>
  );
}