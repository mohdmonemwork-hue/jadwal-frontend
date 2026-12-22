import "../../CSS/Class.css";
import { useState, useEffect } from "react";
import { Link, useParams } from "react-router";
import toast from "react-hot-toast";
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
import { getAllCovers } from "../../services/coverService";
import Timetable from "../../components/Timetable";
import { getTodayDate } from "../../components/date";

function ClassSessions() {
  const [oneClass, setOneClass] = useState(null);
  const [periods, setPeriods] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [schoolSessions, setSchoolSessions] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [staff, setStaff] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [covers, setCovers] = useState([]);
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

    const allCovers = await getAllCovers();
    const todayCovers = [];

    for (let oneCover of allCovers) {
      if (oneCover.absence.date === getTodayDate()) {
        todayCovers.push(oneCover);
      }
    }

    setCovers(todayCovers);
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
        toast.success("Lesson saved");
      } else {
        await createSession(sessionData);
        toast.success("Lesson added");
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
      toast.success("Lesson deleted");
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

  return (
    <div className="page class-sessions">
      {oneClass ? (
        <>
          <div className="profile-banner">
            <Link to={`/classes/${classId}`} className="back-link">
              Back to {oneClass.name}
            </Link>

            <div className="banner-row">
              <div>
                <h2 className="banner-name">Manage Timetable</h2>
                <p className="banner-info">
                  {oneClass.name} - {oneClass.timeSheet.name} -{" "}
                  {sessions.length} lessons
                </p>
              </div>

              {!showForm ? (
                <button className="btn-main" onClick={handleAddLessonClick}>
                  + Add Lesson
                </button>
              ) : null}
            </div>
          </div>

          {error ? <p className="error">{error}</p> : null}

          {showForm ? (
            <form className="form-card lesson-form" onSubmit={handleSubmit}>
              <h3 className="form-title">
                {editingId ? "Edit lesson" : "Add lesson"}
              </h3>

              <p className="form-label">Day</p>
              <div className="chips pick-chips">
                {days.map((day) => (
                  <label
                    key={day}
                    className={
                      formData.day === day ? "pick-chip selected" : "pick-chip"
                    }
                  >
                    <input
                      type="radio"
                      name="day"
                      value={day}
                      checked={formData.day === day}
                      onChange={handleTimeChange}
                      required
                    />
                    {day}
                  </label>
                ))}
              </div>

              <p className="form-label">Period</p>
              <div className="chips pick-chips">
                {lessonPeriods.map((onePeriod) => (
                  <label
                    key={onePeriod._id}
                    title={`${onePeriod.startTime} - ${onePeriod.endTime}`}
                    className={
                      formData.period === onePeriod._id
                        ? "pick-chip selected"
                        : "pick-chip"
                    }
                  >
                    <input
                      type="radio"
                      name="period"
                      value={onePeriod._id}
                      checked={formData.period === onePeriod._id}
                      onChange={handleTimeChange}
                      required
                    />
                    P{onePeriod.number}
                  </label>
                ))}
              </div>

              <p className="form-label">Subject</p>
              <div className="chips pick-chips">
                {subjects.map((oneSubject) => (
                  <label
                    key={oneSubject._id}
                    className="subject-pick"
                    style={
                      formData.subject === oneSubject._id
                        ? {
                            backgroundColor: oneSubject.color,
                            borderColor: oneSubject.color,
                            color: "#ffffff",
                          }
                        : {
                            borderColor: oneSubject.color,
                            color: oneSubject.color,
                          }
                    }
                  >
                    <input
                      type="radio"
                      name="subject"
                      value={oneSubject._id}
                      checked={formData.subject === oneSubject._id}
                      onChange={handleSubjectChange}
                      required
                    />
                    {oneSubject.name}
                  </label>
                ))}
              </div>

              <div className="form-row">
                <div>
                  <label htmlFor="staff">Teacher</label>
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
                </div>

                <div>
                  <label htmlFor="room">Room</label>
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
                </div>
              </div>

              <button className="btn-main">{editingId ? "Save" : "Add"}</button>
              <button type="button" className="btn-text" onClick={handleCancel}>
                Cancel
              </button>
            </form>
          ) : null}

          {periods.length === 0 ? (
            <p className="muted">No periods yet.</p>
          ) : (
            <Timetable
              periods={periods}
              sessions={sessions}
              homeroomName={
                oneClass.homeroomTeacher ? oneClass.homeroomTeacher.name : null
              }
              homeroomRoom={oneClass.homeRoom.name}
              handleEdit={handleEdit}
              handleDelete={handleDelete}
              editingId={showForm ? editingId : null}
              covers={covers}
            />
          )}
        </>
      ) : null}
    </div>
  );
}

export default ClassSessions;
