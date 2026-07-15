import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";

const CATEGORIES = ["DSA", "Backend", "AI/ML", "General"];

export default function AddVideo() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const probeRef = useRef(null);

  const [form, setForm] = useState({
    title: "",
    description: "",
    url: "",
    thumbnail: "",
    category: "General",
  });
  const [duration, setDuration] = useState(0);
  const [probing, setProbing] = useState(false);
  const [probeError, setProbeError] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  // Loads the video URL into a hidden <video> element just to read its real
  // duration — so we don't have to trust a manually typed number.
  const probeDuration = () => {
    if (!form.url) return;
    setProbing(true);
    setProbeError("");
    setDuration(0);

    const el = probeRef.current;
    const handleLoaded = () => {
      setDuration(Math.round(el.duration || 0));
      setProbing(false);
      el.removeEventListener("loadedmetadata", handleLoaded);
      el.removeEventListener("error", handleError);
    };
    const handleError = () => {
      setProbeError("Couldn't read this video's duration — check the URL is a direct .mp4 link.");
      setProbing(false);
      el.removeEventListener("loadedmetadata", handleLoaded);
      el.removeEventListener("error", handleError);
    };

    el.addEventListener("loadedmetadata", handleLoaded);
    el.addEventListener("error", handleError);
    el.src = form.url;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await api.createVideo({ ...form, durationSeconds: duration }, token);
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container">
      <div className="page-head">
        <div className="eyebrow">Contribute</div>
        <h1>Add a video to the portal</h1>
      </div>

      <form className="add-video-form" onSubmit={handleSubmit}>
        {error && <div className="form-error">{error}</div>}

        <div className="field">
          <label>Title</label>
          <input required value={form.title} onChange={update("title")} />
        </div>

        <div className="field">
          <label>Description</label>
          <input value={form.description} onChange={update("description")} />
        </div>

        <div className="field">
          <label>Video URL (direct .mp4 link)</label>
          <div className="url-probe-row">
            <input
              required
              placeholder="https://example.com/lecture.mp4"
              value={form.url}
              onChange={update("url")}
            />
            <button type="button" className="btn btn-ghost btn-sm" onClick={probeDuration} disabled={!form.url || probing}>
              {probing ? "Checking..." : "Check duration"}
            </button>
          </div>
          {duration > 0 && (
            <p className="probe-result">Detected duration: {Math.floor(duration / 60)}m {duration % 60}s</p>
          )}
          {probeError && <p className="form-error">{probeError}</p>}
        </div>

        <div className="field">
          <label>Thumbnail URL</label>
          <input value={form.thumbnail} onChange={update("thumbnail")} placeholder="https://..." />
        </div>

        <div className="field">
          <label>Category</label>
          <select value={form.category} onChange={update("category")}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <button className="btn btn-primary" disabled={saving}>
          {saving ? "Adding..." : "Add video"}
        </button>
      </form>

      {/* hidden probe element — never rendered visibly, used only to read duration */}
      <video ref={probeRef} style={{ display: "none" }} preload="metadata" />
    </div>
  );
}