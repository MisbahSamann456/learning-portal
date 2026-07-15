import { Link } from "react-router-dom";

const SPINE_COLORS = {
  "DSA": "#E8A33D",
  "Backend": "#2F8F82",
  "AI/ML": "#7A5FC0",
  "General": "#55618A",
};

export default function VideoCard({ video, progress }) {
  const spine = SPINE_COLORS[video.category] || SPINE_COLORS.General;
  const pct = progress?.percentWatched || 0;

  return (
    <Link to={`/watch/${video._id}`} className="video-card">
      <span className="spine" style={{ background: spine }} />
      <img className="video-thumb" src={video.thumbnail} alt={video.title} />
      <div className="video-body">
        <div className="cat">{video.category}</div>
        <h3>{video.title}</h3>
        {pct > 0 && (
          <div className="progress-bar">
            <div className="fill" style={{ width: `${Math.min(pct, 100)}%` }} />
          </div>
        )}
      </div>
    </Link>
  );
}
