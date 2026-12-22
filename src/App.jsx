import { useState } from "react";
import { Navigate, Route, Routes } from "react-router";
import { Toaster } from "react-hot-toast";
import Navbar from "./components/Navbar";
import Homepage from "./pages/Homepage";
import SignInPage from "./pages/SigninPage";
import SettingsPage from "./pages/SettingsPage";
import { logout } from "./services/authService";
import SubjectList from "./pages/subjects/SubjectList";
import SubjectDetails from "./pages/subjects/SubjectDetails";
import TimeSheetList from "./pages/timesheets/TimeSheetList";
import TimeSheetDetails from "./pages/timesheets/TimeSheetDetails";
import PeriodList from "./pages/timesheets/PeriodList";
import StaffList from "./pages/staff/StaffList";
import StaffDetails from "./pages/staff/StaffDetails";
import ClassList from "./pages/classes/ClassList";
import ClassDetails from "./pages/classes/ClassDetails";
import DutyList from "./pages/duties/DutyList";
import ClassSessions from "./pages/classes/ClassSessions";
import AbsenceList from "./pages/absences/AbsenceList";

function App() {
  function getUserFromToken() {
    const token = localStorage.getItem("token");

    if (!token) return null;

    const payload = JSON.parse(atob(token.split(".")[1]));

    if (payload.exp * 1000 < Date.now()) {
      localStorage.removeItem("token");
      return null;
    }

    return payload;
  }

  const [user, setUser] = useState(getUserFromToken());

  function handleLogout() {
    logout();
    setUser(null);
  }

  return (
    <div>
      <Navbar user={user} handleLogout={handleLogout} />
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: "#1f1f22",
            color: "#e9e6df",
            border: "1px solid #a8873a",
          },
        }}
      />
      <Routes>
        <Route path="/" element={<Homepage user={user} />} />
        <Route path="/sign-in" element={<SignInPage setUser={setUser} />} />
        <Route
          path="/settings"
          element={user ? <SettingsPage /> : <Navigate to="/sign-in" />}
        />
        <Route path="/subjects" element={<SubjectList user={user} />} />
        <Route
          path="/subjects/:subjectId"
          element={<SubjectDetails user={user} />}
        />

        <Route
          path="/timesheets"
          element={
            user ? <TimeSheetList user={user} /> : <Navigate to="/sign-in" />
          }
        />
        <Route
          path="/timesheets/:timeSheetId"
          element={
            user ? <TimeSheetDetails user={user} /> : <Navigate to="/sign-in" />
          }
        />

        <Route
          path="/timesheets/:timeSheetId/periods"
          element={user ? <PeriodList /> : <Navigate to="/sign-in" />}
        />

        <Route path="/staff" element={<StaffList user={user} />} />
        <Route path="/staff/:staffId" element={<StaffDetails user={user} />} />

        <Route
          path="/classes"
          element={user ? <ClassList /> : <Navigate to="/sign-in" />}
        />

        <Route
          path="/classes/:classId"
          element={user ? <ClassDetails /> : <Navigate to="/sign-in" />}
        />

        <Route
          path="/classes/:classId/sessions"
          element={user ? <ClassSessions /> : <Navigate to="/sign-in" />}
        />

        <Route path="/duties" element={<DutyList user={user} />} />

        <Route
          path="/absences"
          element={user ? <AbsenceList /> : <Navigate to="/sign-in" />}
        />
      </Routes>
    </div>
  );
}

export default App;
