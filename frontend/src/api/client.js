const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function request(path, { method = "GET", body, token } = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || "Request failed");
  }
  return data;
}

export const api = {
  signup: (payload) => request("/auth/signup", { method: "POST", body: payload }),
  login: (payload) => request("/auth/login", { method: "POST", body: payload }),

  getVideos: (token) => request("/videos", { token }),
  getVideo: (id, token) => request(`/videos/${id}`, { token }),
  getContinueWatching: (token) => request("/videos/history/continue-watching", { token }),
  seed: () => request("/videos/seed", { method: "POST" }),

  getBookmarks: (videoId, token) => request(`/bookmarks/video/${videoId}`, { token }),
  addBookmark: (payload, token) => request("/bookmarks", { method: "POST", body: payload, token }),
  updateBookmark: (id, payload, token) => request(`/bookmarks/${id}`, { method: "PUT", body: payload, token }),
  deleteBookmark: (id, token) => request(`/bookmarks/${id}`, { method: "DELETE", token }),

  saveProgress: (payload, token) => request("/progress", { method: "POST", body: payload, token }),
  getProgress: (videoId, token) => request(`/progress/${videoId}`, { token }),

  createVideo: (payload, token) => request("/videos", { method: "POST", body: payload, token }),
getHotMoments: (videoId, token) => request(`/analytics/hot-moments/${videoId}`, { token }),
};
