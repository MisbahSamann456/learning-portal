import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar() {
  const { isAuthed, user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          <span className="brand-mark" />
          Marginalia
        </Link>
        <div className="nav-links">
          {isAuthed ? (
            <>
              <Link to="/add-video" className="btn btn-ghost btn-sm">+ Add video</Link>
              <span>Hi, {user?.name?.split(" ")[0]}</span>
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  logout();
                  navigate("/login");
                }}
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">Log in</Link>
              <Link to="/signup" className="btn btn-amber btn-sm">Sign up</Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}