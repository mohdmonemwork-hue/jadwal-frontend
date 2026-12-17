import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import { getClassById } from "../../services/classService";
import { getAllPeriods } from "../../services/periodService";
import {
  getAllSessions,
  createSession,
  updateSession,
  deleteSession,
} from "../../services/sessionService";
import { getAllSubjects } from "../../services/subjectService";
import { getAllStaff } from "../../services/staffService";
import { getAllRooms } from "../../services/roomService";

function ClassSessions() {
  const [oneClass, setOneClass] = useState(null);
  const [periods, setPeriods] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [schoolSessions, setSchoolSessions] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [staff, setStaff] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    day: "",
    period: "",
    subject: "",
    staff: "",
    room: "",
  });
  const [error, setError] = useState("");

  const { classId } = useParams();
  const navigate = useNavigate();

  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"];

  async function loadTimetable() {
    const response = await getClassById(classId);
    setOneClass(response);

    const allPeriods = await getAllPeriods();
    const classPeriods = [];

    for (let onePeriod of allPeriods) {
      if (onePeriod.timeSheet === response.timeSheet._id) {
        classPeriods.push(onePeriod);
      }
    }

    setPeriods(classPeriods);

    const allSessions = await getAllSessions();
    setSchoolSessions(allSessions);

    const classSessions = [];

    for (let oneSession of allSessions) {
      if (oneSession.class._id === classId) {
        classSessions.push(oneSession);
      }
    }

    setSessions(classSessions);

    const allSubjects = await getAllSubjects();
    setSubjects(allSubjects);

    const allStaff = await getAllStaff();
    setStaff(allStaff);

    const allRooms = await getAllRooms();
    setRooms(allRooms);
  }

  useEffect(() => {
    loadTimetable();
  }, []);

  function handleAddLessonClick() {
    setFormData({
      day: "",
      period: "",
      subject: "",
      staff: "",
      room: oneClass.homeRoom._id,
    });
    setEditingId(null);
    setError("");
    setShowForm(true);
  }

  function handleEdit(oneSession) {
    setFormData({
      day: oneSession.day,
      period: oneSession.period._id,
      subject: oneSession.subject._id,
      staff: oneSession.staff._id,
      room: oneSession.room._id,
    });
    setEditingId(oneSession._id);
    setError("");
    setShowForm(true);
  }

  function handleCancel() {
    setError("");
    setShowForm(false);
  }

  function handleChange(event) {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  }

  function handleTimeChange(event) {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
      staff: "",
    });
  }

  function handleSubjectChange(event) {
    setFormData({ ...formData, subject: event.target.value, staff: "" });
  }

  function isSlotTaken() {
    for (let oneSession of sessions) {
      if (
        oneSession._id !== editingId &&
        oneSession.day === formData.day &&
        oneSession.period._id === formData.period
      ) {
        return true;
      }
    }

    return false;
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (isSlotTaken()) {
      setError("This class already has a lesson at this time");
      return;
    }

    try {
      const sessionData = {
        class: classId,
        day: formData.day,
        period: formData.period,
        subject: formData.subject,
        staff: formData.staff,
        room: formData.room,
      };

      if (editingId) {
        await updateSession(editingId, sessionData);
      } else {
        await createSession(sessionData);
      }

      setError("");
      setShowForm(false);
      loadTimetable();
    } catch (err) {
      setError(err.response.data.message);
    }
  }

  async function handleDelete(oneSession) {
    if (
      !window.confirm(`Delete ${oneSession.subject.name} on ${oneSession.day}?`)
    ) {
      return;
    }

    try {
      await deleteSession(oneSession._id);
      setError("");
      setShowForm(false);
      loadTimetable();
    } catch (err) {
      setError(err.response.data.message);
    }
  }

  function teachesSubject(oneStaff) {
    for (let oneSubject of oneStaff.subjects) {
      if (oneSubject._id === formData.subject) {
        return true;
      }
    }

    return false;
  }

  function isSameTime(oneSession) {
    for (let onePeriod of periods) {
      if (onePeriod._id === formData.period) {
        return (
          oneSession._id !== editingId &&
          oneSession.day === formData.day &&
          oneSession.period.startTime < onePeriod.endTime &&
          oneSession.period.endTime > onePeriod.startTime
        );
      }
    }

    return false;
  }

  function getBusyClass(oneStaff) {
    for (let oneSession of schoolSessions) {
      if (oneSession.staff._id === oneStaff._id && isSameTime(oneSession)) {
        return oneSession.class.name;
      }
    }

    return null;
  }

  function getRoomClass(roomId) {
    for (let oneSession of schoolSessions) {
      if (
        oneSession.room &&
        oneSession.room._id === roomId &&
        isSameTime(oneSession)
      ) {
        return oneSession.class.name;
      }
    }

    return null;
  }

  const subjectTeachers = staff.filter((oneStaff) => teachesSubject(oneStaff));

  const freeTeachers = subjectTeachers.filter(
    (oneStaff) => !getBusyClass(oneStaff),
  );

  const busyTeachers = subjectTeachers.filter((oneStaff) =>
    getBusyClass(oneStaff),
  );

  const freeRooms = rooms.filter((oneRoom) => !getRoomClass(oneRoom._id));

  const busyRooms = rooms.filter((oneRoom) => getRoomClass(oneRoom._id));

  const lessonPeriods = periods.filter(
    (onePeriod) => onePeriod.kind === "Class",
  );

  function showCell(day, periodId) {
    for (let oneSession of sessions) {
      if (oneSession.day === day && oneSession.period._id === periodId) {
        return (
          <>
            {oneSession.subject.name}
            <br />
            {oneSession.room.name}
            <br />
            {oneSession.staff.name}
            <br />
            <button onClick={() => handleEdit(oneSession)}>Edit</button>
            <button onClick={() => handleDelete(oneSession)}>Delete</button>
          </>
        );
      }
    }

    return null;
  }

  function showHomeroom() {
    if (!oneClass.homeroomTeacher) {
      return null;
    }

    return (
      <>
        {oneClass.homeroomTeacher.name}
        <br />
        {oneClass.homeRoom.name}
      </>
    );
  }

  return (
    <div className="page class-sessions">
      <h1>Timetable</h1>
      <p className="error">{error}</p>

      {oneClass ? (
        <>
          <h2>
            {oneClass.name} - {oneClass.timeSheet.name}
          </h2>

          <button onClick={() => navigate(`/classes/${classId}`)}>
            Back to Class
          </button>

          <button onClick={handleAddLessonClick}>+ Add lesson</button>

          {showForm ? (
            <form onSubmit={handleSubmit}>
              <label htmlFor="day">Day:</label>
              <select
                value={formData.day}
                onChange={handleTimeChange}
                name="day"
                id="day"
                required
              >
                <option value="">Select a day</option>
                {days.map((day) => (
                  <option key={day} value={day}>
                    {day}
                  </option>
                ))}
              </select>

              <label htmlFor="period">Period:</label>
              <select
                value={formData.period}
                onChange={handleTimeChange}
                name="period"
                id="period"
                required
              >
                <option value="">Select a period</option>
                {lessonPeriods.map((onePeriod) => (
                  <option key={onePeriod._id} value={onePeriod._id}>
                    P{onePeriod.number} ({onePeriod.startTime})
                  </option>
                ))}
              </select>

              <label htmlFor="subject">Subject:</label>
              <select
                value={formData.subject}
                onChange={handleSubjectChange}
                name="subject"
                id="subject"
                required
              >
                <option value="">Select a subject</option>
                {subjects.map((oneSubject) => (
                  <option key={oneSubject._id} value={oneSubject._id}>
                    {oneSubject.name}
                  </option>
                ))}
              </select>

              <label htmlFor="staff">Teacher:</label>
              <select
                value={formData.staff}
                onChange={handleChange}
                name="staff"
                id="staff"
                required
              >
                <option value="">Select a teacher</option>
                {freeTeachers.map((oneStaff) => (
                  <option key={oneStaff._id} value={oneStaff._id}>
                    {oneStaff.name}
                  </option>
                ))}
                {busyTeachers.length > 0 ? <hr /> : null}
                {busyTeachers.map((oneStaff) => (
                  <option
                    key={oneStaff._id}
                    value={oneStaff._id}
                    className="busy"
                    disabled
                  >
                    {oneStaff.name} (AT {getBusyClass(oneStaff)})
                  </option>
                ))}
              </select>

              <label htmlFor="room">Room:</label>
              <select
                value={getRoomClass(formData.room) ? "" : formData.room}
                onChange={handleChange}
                name="room"
                id="room"
                required
              >
                <option value="">Select a room</option>
                {freeRooms.map((oneRoom) => (
                  <option key={oneRoom._id} value={oneRoom._id}>
                    {oneRoom.name}
                  </option>
                ))}
                {busyRooms.length > 0 ? <hr /> : null}
                {busyRooms.map((oneRoom) => (
                  <option
                    key={oneRoom._id}
                    value={oneRoom._id}
                    className="busy"
                    disabled
                  >
                    {oneRoom.name} (AT {getRoomClass(oneRoom._id)})
                  </option>
                ))}
              </select>

              <button>{editingId ? "Save" : "Add"}</button>
              <button type="button" onClick={handleCancel}>
                Cancel
              </button>
            </form>
          ) : null}

          {periods.length === 0 ? (
            <p> no periods yet</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Day</th>
                  {periods.map((onePeriod) => (
                    <th key={onePeriod._id}>
                      {onePeriod.kind === "Class"
                        ? `P${onePeriod.number}`
                        : onePeriod.name}
                      <br />
                      {onePeriod.startTime}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {days.map((day) => (
                  <tr key={day}>
                    <td>{day}</td>
                    {periods.map((onePeriod) => (
                      <td key={onePeriod._id}>
                        {onePeriod.kind === "Homeroom"
                          ? showHomeroom()
                          : showCell(day, onePeriod._id)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      ) : null}
    </div>
  );
}

export default ClassSessions;
