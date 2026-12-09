import "../CSS/Navbar.css";
import { Link } from "react-router";

function Navbar({ user, handleLogout }) {
  return (
    <nav>
      <Link to="/">Map</Link>

      {user ? (
        <>
          <Link to="/settings">Settings</Link>
          <button onClick={handleLogout}>Sign Out</button>
        </>
      ) : (
        <Link to="/sign-in">Sign In</Link>
      )}
    </nav>
  );
}

export default Navbar;
