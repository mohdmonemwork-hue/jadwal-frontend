import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import {
  getStaffById,
  updateStaff,
  deleteStaff,
} from "../../services/staffService";
import { getAllSubjects } from "../../services/subjectService";
import { getAllDuties } from "../../services/dutyService";
import { getAllClasses } from "../../services/classService";
import { getAllPeriods } from "../../services/periodService";
import { getAllSessions } from "../../services/sessionService";
import { getAllCovers } from "../../services/coverService";
import { sendTimetableEmail } from "../../services/emailService";
import Timetable from "../../components/Timetable";

function StaffDetails({ user }) {
  const [oneStaff, setOneStaff] = useState(null);
  const [homeroomClass, setHomeroomClass] = useState(null);
  const [periods, setPeriods] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [duties, setDuties] = useState([]);
  const [covers, setCovers] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subjects: [],
  });
  const [error, setError] = useState("");

  const { staffId } = useParams();
  const navigate = useNavigate();

  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"];

  async function loadStaff() {
    const response = await getStaffById(staffId);
    setOneStaff(response);
    const allClasses = await getAllClasses();
    let staffHomeroom = null;

    for (let oneClass of allClasses) {
      if (
        oneClass.homeroomTeacher &&
        oneClass.homeroomTeacher._id === staffId
      ) {
        staffHomeroom = oneClass;
      }
    }

    setHomeroomClass(staffHomeroom);

    const allSessions = await getAllSessions();
    const staffSessions = [];

    for (let oneSession of allSessions) {
      if (oneSession.staff._id === staffId) {
        staffSessions.push(oneSession);
      }
    }

    const allCovers = await getAllCovers();
    const todayCovers = [];

    for (let oneCover of allCovers) {
      if (oneCover.absence.date === new Date().toLocaleDateString("en-CA")) {
        todayCovers.push(oneCover);

        if (oneCover.substitute._id === staffId) {
          for (let oneSession of allSessions) {
            if (oneSession._id === oneCover.session._id) {
              staffSessions.push(oneSession);
            }
          }
        }
      }
    }

    setCovers(todayCovers);
    setSessions(staffSessions);

    const allPeriods = await getAllPeriods();
    const staffPeriods = [];

    if (staffHomeroom) {
      for (let onePeriod of allPeriods) {
        if (
          onePeriod.timeSheet === staffHomeroom.timeSheet._id &&
          onePeriod.kind === "Homeroom"
        ) {
          staffPeriods.push(onePeriod);
        }
      }
    }

    for (let oneSession of staffSessions) {
      let alreadyAdded = false;

      for (let onePeriod of staffPeriods) {
        if (
          onePeriod.startTime === oneSession.period.startTime &&
          onePeriod.endTime === oneSession.period.endTime
        ) {
          alreadyAdded = true;
        }
      }

      if (!alreadyAdded) {
        staffPeriods.push({
          _id: oneSession.period._id,
          kind: "Class",
          startTime: oneSession.period.startTime,
          endTime: oneSession.period.endTime,
        });
      }
    }

    staffPeriods.sort((a, b) => (a.startTime < b.startTime ? -1 : 1));

    setPeriods(staffPeriods);

    const allSubjects = await getAllSubjects();
    setSubjects(allSubjects);

    const allDuties = await getAllDuties();
    const staffDuties = [];

    for (let day of days) {
      for (let oneDuty of allDuties) {
        for (let dutyStaff of oneDuty.staff) {
          if (oneDuty.day === day && dutyStaff._id === staffId) {
            staffDuties.push(oneDuty);
          }
        }
      }
    }

    setDuties(staffDuties);
  }

  useEffect(() => {
    loadStaff();
  }, []);

  function handleEdit() {
    const staffSubjects = [];

    for (let oneSubject of oneStaff.subjects) {
      staffSubjects.push(oneSubject._id);
    }

    setFormData({
      name: oneStaff.name,
      email: oneStaff.email,
      subjects: staffSubjects,
    });
    setIsEditing(true);
  }

  function handleChange(event) {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  }

  function isSubjectChecked(subjectId) {
    for (let oneId of formData.subjects) {
      if (oneId === subjectId) {
        return true;
      }
    }

    return false;
  }

  function handleSubjectsChange(event) {
    const selectedSubjects = [];

    for (let oneId of formData.subjects) {
      if (oneId !== event.target.value) {
        selectedSubjects.push(oneId);
      }
    }

    if (event.target.checked) {
      selectedSubjects.push(event.target.value);
    }

    setFormData({ ...formData, subjects: selectedSubjects });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    try {
      await updateStaff(staffId, formData);
      setIsEditing(false);
      setError("");
      loadStaff();
    } catch (err) {
      setError(err.response.data.message);
    }
  }

  async function handleSendEmail() {
    try {
      const response = await sendTimetableEmail(staffId);
      window.alert(response.message);
    } catch (err) {
      setError(err.response.data.message);
    }
  }

  async function handleDelete() {
    if (!window.confirm(`Delete ${oneStaff.name}?`)) {
      return;
    }

    try {
      await deleteStaff(staffId);
      navigate("/staff");
    } catch (err) {
      setError(err.response.data.message);
    }
  }

  return (
    <div className="page staff-details">
      <h1>Staff Details</h1>
      <p className="error">{error}</p>

      {oneStaff ? (
        <>
          {isEditing ? (
            <form onSubmit={handleSubmit}>
              <label htmlFor="name">Name:</label>
              <input
                type="text"
                value={formData.name}
                onChange={handleChange}
                name="name"
                id="name"
                required
              />

              <label htmlFor="email">Email:</label>
              <input
                type="email"
                value={formData.email}
                onChange={handleChange}
                name="email"
                id="email"
                required
              />

              <p>Subjects:</p>
              {subjects.map((oneSubject) => (
                <label key={oneSubject._id}>
                  <input
                    type="checkbox"
                    value={oneSubject._id}
                    checked={isSubjectChecked(oneSubject._id)}
                    onChange={handleSubjectsChange}
                  />
                  {oneSubject.name}
                </label>
              ))}

              <button>Save</button>
              <button type="button" onClick={() => setIsEditing(false)}>
                Cancel
              </button>
            </form>
          ) : (
            <>
              <h2>{oneStaff.name}</h2>
              <p>
                <b>Email:</b> {oneStaff.email}
              </p>
              <p>
                <b>Homeroom:</b>{" "}
                {homeroomClass ? homeroomClass.name : "Not a homeroom teacher"}
              </p>

              <h3>Subjects</h3>

              {oneStaff.subjects.length === 0 ? <p>No subjects yet.</p> : null}

              {oneStaff.subjects.map((oneSubject) => (
                <p key={oneSubject._id}>{oneSubject.name}</p>
              ))}

              {user ? (
                <>
                  <button onClick={handleEdit}>Edit</button>
                  <button onClick={handleDelete}>Delete</button>
                  <button onClick={handleSendEmail}>Email timetable</button>
                </>
              ) : null}
            </>
          )}

          <h3>Timetable</h3>

          {periods.length === 0 ? (
            <p>No lessons yet.</p>
          ) : (
            <Timetable
              periods={periods}
              sessions={sessions}
              homeroomName={homeroomClass ? homeroomClass.name : null}
              homeroomRoom={homeroomClass ? homeroomClass.homeRoom.name : null}
              covers={covers}
            />
          )}

          <h3>Duties</h3>

          {duties.length === 0 ? <p>No duties yet.</p> : null}

          {duties.map((oneDuty) => (
            <p key={oneDuty._id}>
              {oneDuty.day} - {oneDuty.period.name} ({oneDuty.period.startTime}-
              {oneDuty.period.endTime}) - {oneDuty.room.name}
            </p>
          ))}
        </>
      ) : null}
    </div>
  );
}

export default StaffDetails;
