import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Watch from "./pages/Watch.jsx";
import { useAuth } from "./context/AuthContext.jsx";
import AddVideo from "./pages/AddVideo.jsx";

function Protected({ children }) {
  const { isAuthed } = useAuth();
  return isAuthed ? children : <Navigate to="/login" replace />;
}

export default function App() {
  const { isAuthed } = useAuth();
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/login" element={isAuthed ? <Navigate to="/" replace /> : <Login />} />
        <Route path="/signup" element={isAuthed ? <Navigate to="/" replace /> : <Signup />} />
        <Route path="/" element={<Protected><Dashboard /></Protected>} />
        <Route path="/watch/:id" element={<Protected><Watch /></Protected>} />
        <Route path="*" element={<Navigate to="/" replace />} />
        <Route path="/add-video" element={<Protected><AddVideo /></Protected>} />
      </Routes>
    </>
  );
}
