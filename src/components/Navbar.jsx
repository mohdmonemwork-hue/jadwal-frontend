import "../CSS/Navbar.css";
import { Link } from "react-router";

function Navbar({ user, handleLogout }) {
  return (
    <nav>
      <Link to="/">Map</Link>
      <Link to="/subjects">Subjects</Link>
      <Link to="/staff">Staff</Link>

      {user ? (
        <>
          <Link to="/classes">Classes</Link>
          <Link to="/timesheets">Time Sheets</Link>
          <Link to="/settings">Settings</Link>
          <Link to="/duties">Duties</Link>
          <Link to="/absences">Absences</Link>
          <button onClick={handleLogout}>Sign Out</button>
        </>
      ) : (
        <Link to="/sign-in">Sign In</Link>
      )}
    </nav>
  );
}

export default Navbar;
