import { useState, useEffect } from "react";
import {
  getAllAbsences,
  createAbsence,
  deleteAbsence,
} from "../../services/absenceService";
import { getAllStaff } from "../../services/staffService";
import { getAllSessions } from "../../services/sessionService";
import { getAllPeriods } from "../../services/periodService";

function AbsenceList() {
  const [absences, setAbsences] = useState([]);
  const [staff, setStaff] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [periods, setPeriods] = useState([]);
  const [formData, setFormData] = useState({ staff: "" });
  const [error, setError] = useState("");

  const now = new Date();
  const today = now.toLocaleDateString("en-CA");
  const todayName = now.toLocaleDateString("en-US", { weekday: "long" });

  async function loadAbsences() {
    const allAbsences = await getAllAbsences();
    const todayAbsences = [];

    for (let oneAbsence of allAbsences) {
      if (oneAbsence.date === today) {
        todayAbsences.push(oneAbsence);
      }
    }

    setAbsences(todayAbsences);

    const allStaff = await getAllStaff();
    setStaff(allStaff);

    const allSessions = await getAllSessions();
    setSessions(allSessions);

    const allPeriods = await getAllPeriods();
    setPeriods(allPeriods);
  }

  useEffect(() => {
    loadAbsences();
  }, []);

  function handleChange(event) {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    try {
      await createAbsence({ staff: formData.staff, date: today });
      setFormData({ staff: "" });
      setError("");
      loadAbsences();
    } catch (err) {
      setError(err.response.data.message);
    }
  }

  async function handleDelete(oneAbsence) {
    if (!window.confirm(`Delete ${oneAbsence.staff.name}'s absence?`)) {
      return;
    }

    try {
      await deleteAbsence(oneAbsence._id);
      setError("");
      loadAbsences();
    } catch (err) {
      setError(err.response.data.message);
    }
  }

  function isAbsent(staffId) {
    for (let oneAbsence of absences) {
      if (oneAbsence.staff._id === staffId) {
        return true;
      }
    }

    return false;
  }

  function getTodayLessons(staffId) {
    const todayLessons = [];

    for (let onePeriod of periods) {
      for (let oneSession of sessions) {
        if (
          oneSession.staff._id === staffId &&
          oneSession.day === todayName &&
          oneSession.period._id === onePeriod._id
        ) {
          todayLessons.push(oneSession);
        }
      }
    }

    return todayLessons;
  }

  const presentStaff = staff.filter((oneStaff) => !isAbsent(oneStaff._id));

  const absentStaff = staff.filter((oneStaff) => isAbsent(oneStaff._id));

  return (
    <div className="page absence-list">
      <h1>Absences</h1>
      <h2>
        {todayName} {today}
      </h2>
      <p className="error">{error}</p>

      <form onSubmit={handleSubmit}>
        <label htmlFor="staff">Teacher:</label>
        <select
          value={formData.staff}
          onChange={handleChange}
          name="staff"
          id="staff"
          required
        >
          <option value="">Select a teacher</option>
          {presentStaff.map((oneStaff) => (
            <option key={oneStaff._id} value={oneStaff._id}>
              {oneStaff.name}
            </option>
          ))}
          {absentStaff.length > 0 ? <hr /> : null}
          {absentStaff.map((oneStaff) => (
            <option
              key={oneStaff._id}
              value={oneStaff._id}
              className="busy"
              disabled
            >
              {oneStaff.name} (absent)
            </option>
          ))}
        </select>

        <button>Add Absence</button>
      </form>

      {absences.length === 0 ? <p>No absences today</p> : null}

      {absences.map((oneAbsence) => (
        <div key={oneAbsence._id}>
          <h3>{oneAbsence.staff.name}</h3>

          {getTodayLessons(oneAbsence.staff._id).length === 0 ? (
            <p>No lessons today</p>
          ) : null}

          {getTodayLessons(oneAbsence.staff._id).map((oneSession) => (
            <p key={oneSession._id}>
              {oneSession.period.startTime}-{oneSession.period.endTime} -{" "}
              {oneSession.class.name} - {oneSession.subject.name} -{" "}
              {oneSession.room.name}
            </p>
          ))}

          <button onClick={() => handleDelete(oneAbsence)}>Delete</button>
        </div>
      ))}
    </div>
  );
}

export default AbsenceList;
