import { useEffect, useState } from "react";
import { api } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import VideoCard from "../components/VideoCard.jsx";

export default function Dashboard() {
  const { token } = useAuth();
  const [videos, setVideos] = useState([]);
  const [continueWatching, setContinueWatching] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        let list = await api.getVideos(token);
        if (list.length === 0) {
          await api.seed();
          list = await api.getVideos(token);
        }
        setVideos(list);
        const cw = await api.getContinueWatching(token);
        setContinueWatching(cw);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [token]);

  if (loading) return <div className="container loading">Loading videos…</div>;
  if (error) return <div className="container error-msg">{error}</div>;

  return (
    <div className="container">
      <div className="page-head">
        <div className="eyebrow">Learning Portal</div>
        <h1>What are you studying today?</h1>
      </div>

      {continueWatching.length > 0 && (
        <>
          <div className="section-title">Continue watching</div>
          <div className="video-grid">
            {continueWatching.map((entry) => (
              <VideoCard key={entry._id} video={entry.video} progress={entry} />
            ))}
          </div>
        </>
      )}

      <div className="section-title">All videos</div>
      <div className="video-grid">
        {videos.map((v) => (
          <VideoCard key={v._id} video={v} />
        ))}
      </div>
    </div>
  );
}
