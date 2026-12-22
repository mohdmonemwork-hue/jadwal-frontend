import "../CSS/Navbar.css";
import { useState, useEffect } from "react";
import { Link, NavLink } from "react-router";
import {
  TbMap,
  TbBook,
  TbUsers,
  TbShield,
  TbSchool,
  TbClock,
  TbUserOff,
  TbSettings,
  TbLogout,
  TbLogin,
} from "react-icons/tb";

function Navbar({ user, handleLogout }) {
  const [isScrolled, setIsScrolled] = useState(false);

  function handleScroll() {
    setIsScrolled(window.scrollY > 60);
  }

  useEffect(() => {
    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <nav className={isScrolled ? "scrolled" : null}>
      <Link to="/" className="nav-title">
        JADWAL
      </Link>
      <div className="nav-line"></div>

      <div className="nav-links">
        <NavLink to="/">
          <TbMap /> Map
        </NavLink>
        <NavLink to="/subjects">
          <TbBook /> Subjects
        </NavLink>
        <NavLink to="/staff">
          <TbUsers /> Staff
        </NavLink>
        <NavLink to="/duties">
          <TbShield /> Duties
        </NavLink>

        {user ? (
          <>
            <NavLink to="/classes">
              <TbSchool /> Classes
            </NavLink>
            <NavLink to="/timesheets">
              <TbClock /> Time Sheets
            </NavLink>
            <NavLink to="/absences">
              <TbUserOff /> Absences
            </NavLink>
            <NavLink to="/settings">
              <TbSettings /> Settings
            </NavLink>
          </>
        ) : null}
      </div>

      <div className="nav-corner">
        {user ? (
          <button onClick={handleLogout} title="Sign out">
            <TbLogout />
          </button>
        ) : (
          <Link to="/sign-in">
            <TbLogin /> Sign In
          </Link>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
