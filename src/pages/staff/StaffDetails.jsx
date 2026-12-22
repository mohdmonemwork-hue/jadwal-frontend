import "../../CSS/Staff.css";
import { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router";
import { TbEdit, TbMail, TbMapPin } from "react-icons/tb";
import toast from "react-hot-toast";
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
import { getTodayDate } from "../../components/date";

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
  const today = new Date().toLocaleDateString("en-US", { weekday: "long" });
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
      if (oneCover.absence.date === getTodayDate()) {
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
      toast.success(`${formData.name} saved`);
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

  function countOwnLessons() {
    let count = 0;

    for (let oneSession of sessions) {
      if (oneSession.staff._id === staffId) {
        count = count + 1;
      }
    }

    return count;
  }

  function countTodayCovers() {
    let count = 0;

    for (let oneCover of covers) {
      if (oneCover.substitute._id === staffId) {
        count = count + 1;
      }
    }

    return count;
  }

  function getDutyBreaks() {
    const dutyBreaks = [];

    for (let oneDuty of duties) {
      let alreadyAdded = false;

      for (let onePeriod of dutyBreaks) {
        if (onePeriod._id === oneDuty.period._id) {
          alreadyAdded = true;
        }
      }

      if (!alreadyAdded) {
        dutyBreaks.push(oneDuty.period);
      }
    }

    dutyBreaks.sort((a, b) => (a.startTime < b.startTime ? -1 : 1));

    return dutyBreaks;
  }

  function getDayDuty(day, periodId) {
    for (let oneDuty of duties) {
      if (oneDuty.day === day && oneDuty.period._id === periodId) {
        return oneDuty;
      }
    }

    return null;
  }

  return (
    <div className="page staff-details">
      {error ? <p className="error">{error}</p> : null}

      {oneStaff ? (
        <>
          {isEditing ? (
            <form className="form-card" onSubmit={handleSubmit}>
              <div className="form-row">
                <div>
                  <label htmlFor="name">Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={handleChange}
                    name="name"
                    id="name"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="email">Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    name="email"
                    id="email"
                    required
                  />
                </div>
              </div>

              <p className="form-label">Subjects</p>
              <div className="chips">
                {subjects.map((oneSubject) => (
                  <label
                    key={oneSubject._id}
                    className="chip"
                    style={
                      isSubjectChecked(oneSubject._id)
                        ? {
                            backgroundColor: oneSubject.color,
                            borderColor: oneSubject.color,
                            color: "#ffffff",
                          }
                        : null
                    }
                  >
                    <input
                      type="checkbox"
                      value={oneSubject._id}
                      checked={isSubjectChecked(oneSubject._id)}
                      onChange={handleSubjectsChange}
                    />
                    {oneSubject.name}
                  </label>
                ))}
              </div>
              <p className="chip-count">
                {formData.subjects.length} subjects selected
              </p>

              <button className="btn-main">Save</button>
              <button
                type="button"
                className="btn-text"
                onClick={() => setIsEditing(false)}
              >
                Cancel
              </button>
            </form>
          ) : (
            <>
              <div className="profile-banner">
                <Link to="/staff" className="back-link">
                  Back to Staff
                </Link>

                <div className="banner-row">
                  <div>
                    <p className="banner-name">{oneStaff.name}</p>
                    <p className="banner-info">
                      {oneStaff.email}
                      {homeroomClass
                        ? ` - Homeroom ${homeroomClass.name}`
                        : null}
                    </p>
                    <div>
                      {oneStaff.subjects.map((oneSubject) => (
                        <span
                          key={oneSubject._id}
                          className="subject-chip"
                          style={{ backgroundColor: oneSubject.color }}
                        >
                          {oneSubject.name}
                        </span>
                      ))}
                    </div>
                  </div>

                  {user ? (
                    <div className="banner-buttons">
                      <button className="banner-edit" onClick={handleEdit}>
                        <TbEdit /> Edit
                      </button>
                      <button className="banner-delete" onClick={handleDelete}>
                        Delete
                      </button>
                      <button
                        className="banner-icon"
                        onClick={handleSendEmail}
                        title="Email timetable"
                      >
                        <TbMail />
                      </button>
                    </div>
                  ) : null}
                </div>
              </div>

              <div className="summary-row">
                <p>
                  <span>{countOwnLessons()}</span> lessons a week
                </p>
                <p>
                  <span>{duties.length}</span> duties
                </p>
                <p>
                  <span>{countTodayCovers()}</span> covers today
                </p>
              </div>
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

          {duties.length > 0 ? (
            <table className="duty-table">
              <thead>
                <tr>
                  <th></th>
                  {getDutyBreaks().map((onePeriod) => (
                    <th key={onePeriod._id}>
                      <span className="duty-break">{onePeriod.name}</span>
                      <span className="duty-time">{onePeriod.startTime}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {days.map((day) => (
                  <tr key={day} className={day === today ? "today" : null}>
                    <td className="duty-day">{day}</td>
                    {getDutyBreaks().map((onePeriod) => (
                      <td key={onePeriod._id}>
                        {getDayDuty(day, onePeriod._id) ? (
                          <span className="area-tag">
                            <TbMapPin />
                            {getDayDuty(day, onePeriod._id).room.name}
                          </span>
                        ) : (
                          <span className="no-duty">-</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          ) : null}
        </>
      ) : null}
    </div>
  );
}

export default StaffDetails;
