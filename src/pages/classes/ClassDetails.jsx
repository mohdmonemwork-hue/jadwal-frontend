import "../../CSS/Class.css";
import { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router";
import toast from "react-hot-toast";
import { TbDoor, TbUser, TbClock, TbEdit, TbCalendarCog } from "react-icons/tb";
import {
  getAllClasses,
  getClassById,
  updateClass,
  deleteClass,
} from "../../services/classService";
import { getAllRooms } from "../../services/roomService";
import { getAllStaff } from "../../services/staffService";
import { getAllTimeSheets } from "../../services/timeSheetService";
import { getAllPeriods } from "../../services/periodService";
import { getAllSessions } from "../../services/sessionService";
import { getAllCovers } from "../../services/coverService";
import Timetable from "../../components/Timetable";
import { getTodayDate } from "../../components/date";

function ClassDetails() {
  const [oneClass, setOneClass] = useState(null);
  const [classes, setClasses] = useState([]);
  const [periods, setPeriods] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [covers, setCovers] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [staff, setStaff] = useState([]);
  const [timeSheets, setTimeSheets] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    homeRoom: "",
    homeroomTeacher: "",
    timeSheet: "",
  });
  const [error, setError] = useState("");

  const { classId } = useParams();

  const navigate = useNavigate();

  async function loadClass() {
    const response = await getClassById(classId);
    setOneClass(response);

    const allRooms = await getAllRooms();
    setRooms(allRooms);

    const allStaff = await getAllStaff();
    setStaff(allStaff);

    const allTimeSheets = await getAllTimeSheets();
    setTimeSheets(allTimeSheets);

    const allClasses = await getAllClasses();
    setClasses(allClasses);

    const allPeriods = await getAllPeriods();
    const classPeriods = [];

    for (let onePeriod of allPeriods) {
      if (onePeriod.timeSheet === response.timeSheet._id) {
        classPeriods.push(onePeriod);
      }
    }

    setPeriods(classPeriods);

    const allSessions = await getAllSessions();
    const classSessions = [];

    for (let oneSession of allSessions) {
      if (oneSession.class._id === classId) {
        classSessions.push(oneSession);
      }
    }

    setSessions(classSessions);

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
    loadClass();
  }, []);

  function handleEdit() {
    setFormData({
      name: oneClass.name,
      homeRoom: oneClass.homeRoom._id,
      homeroomTeacher: oneClass.homeroomTeacher
        ? oneClass.homeroomTeacher._id
        : "",
      timeSheet: oneClass.timeSheet._id,
    });
    setIsEditing(true);
  }

  function handleChange(event) {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    try {
      await updateClass(classId, {
        name: formData.name,
        homeRoom: formData.homeRoom,
        homeroomTeacher: formData.homeroomTeacher || null,
        timeSheet: formData.timeSheet,
      });
      toast.success(`${formData.name} saved`);
      setIsEditing(false);
      setError("");
      loadClass();
    } catch (err) {
      setError(err.response.data.message);
    }
  }

  async function handleDelete() {
    if (!window.confirm(`Delete ${oneClass.name}?`)) {
      return;
    }

    try {
      await deleteClass(classId);
      navigate("/classes");
    } catch (err) {
      setError(err.response.data.message);
    }
  }

  function getRoomClass(roomId) {
    for (let otherClass of classes) {
      if (
        otherClass._id !== classId &&
        otherClass.homeRoom &&
        otherClass.homeRoom._id === roomId
      ) {
        return otherClass.name;
      }
    }

    return null;
  }

  function getTeacherClass(staffId) {
    for (let otherClass of classes) {
      if (
        otherClass._id !== classId &&
        otherClass.homeroomTeacher &&
        otherClass.homeroomTeacher._id === staffId
      ) {
        return otherClass.name;
      }
    }

    return null;
  }

  function countSubjects() {
    const subjectIds = [];

    for (let oneSession of sessions) {
      let alreadyAdded = false;

      for (let oneId of subjectIds) {
        if (oneId === oneSession.subject._id) {
          alreadyAdded = true;
        }
      }

      if (!alreadyAdded) {
        subjectIds.push(oneSession.subject._id);
      }
    }

    return subjectIds.length;
  }

  function countTeachers() {
    const staffIds = [];

    for (let oneSession of sessions) {
      let alreadyAdded = false;

      for (let oneId of staffIds) {
        if (oneId === oneSession.staff._id) {
          alreadyAdded = true;
        }
      }

      if (!alreadyAdded) {
        staffIds.push(oneSession.staff._id);
      }
    }

    return staffIds.length;
  }

  function countTodayCovers() {
    let count = 0;

    for (let oneCover of covers) {
      for (let oneSession of sessions) {
        if (oneCover.session._id === oneSession._id) {
          count = count + 1;
        }
      }
    }

    return count;
  }

  const freeRooms = rooms.filter((oneRoom) => !getRoomClass(oneRoom._id));

  const takenRooms = rooms.filter((oneRoom) => getRoomClass(oneRoom._id));

  const freeTeachers = staff.filter(
    (oneStaff) => !getTeacherClass(oneStaff._id),
  );

  const takenTeachers = staff.filter((oneStaff) =>
    getTeacherClass(oneStaff._id),
  );

  return (
    <div className="page class-details">
      {oneClass ? (
        <>
          <div className="profile-banner">
            <Link to="/classes" className="back-link">
              Back to Classes
            </Link>

            <div className="banner-row">
              <div>
                <h2 className="banner-name">{oneClass.name}</h2>
                <p className="banner-info class-info">
                  <span>
                    <TbDoor /> {oneClass.homeRoom.name}
                  </span>
                  <span>
                    <TbUser />{" "}
                    {oneClass.homeroomTeacher
                      ? oneClass.homeroomTeacher.name
                      : "No homeroom teacher"}
                  </span>
                  <span>
                    <TbClock /> {oneClass.timeSheet.name}
                  </span>
                </p>
              </div>

              <div className="banner-buttons">
                <button className="banner-edit" onClick={handleEdit}>
                  <TbEdit /> Edit
                </button>
                <button className="banner-delete" onClick={handleDelete}>
                  Delete
                </button>
              </div>
            </div>
          </div>

          {error ? <p className="error">{error}</p> : null}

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
                  <label htmlFor="homeRoom">Home Room</label>
                  <select
                    value={formData.homeRoom}
                    onChange={handleChange}
                    name="homeRoom"
                    id="homeRoom"
                    required
                  >
                    <option value="">Select a room</option>
                    {freeRooms.map((oneRoom) => (
                      <option key={oneRoom._id} value={oneRoom._id}>
                        {oneRoom.name}
                      </option>
                    ))}
                    {takenRooms.length > 0 ? <hr /> : null}
                    {takenRooms.map((oneRoom) => (
                      <option
                        key={oneRoom._id}
                        value={oneRoom._id}
                        className="busy"
                        disabled
                      >
                        {oneRoom.name} (home room of {getRoomClass(oneRoom._id)}
                        )
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div>
                  <label htmlFor="homeroomTeacher">Homeroom Teacher</label>
                  <select
                    value={formData.homeroomTeacher}
                    onChange={handleChange}
                    name="homeroomTeacher"
                    id="homeroomTeacher"
                  >
                    <option value="">None</option>
                    {freeTeachers.map((oneStaff) => (
                      <option key={oneStaff._id} value={oneStaff._id}>
                        {oneStaff.name}
                      </option>
                    ))}
                    {takenTeachers.length > 0 ? <hr /> : null}
                    {takenTeachers.map((oneStaff) => (
                      <option
                        key={oneStaff._id}
                        value={oneStaff._id}
                        className="busy"
                        disabled
                      >
                        {oneStaff.name} (homeroom of{" "}
                        {getTeacherClass(oneStaff._id)})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="timeSheet">Time Sheet</label>
                  <select
                    value={formData.timeSheet}
                    onChange={handleChange}
                    name="timeSheet"
                    id="timeSheet"
                    required
                  >
                    <option value="">Select a time sheet</option>
                    {timeSheets.map((oneTimeSheet) => (
                      <option key={oneTimeSheet._id} value={oneTimeSheet._id}>
                        {oneTimeSheet.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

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
              <div className="summary-row">
                <p>
                  <span>{sessions.length}</span>lessons a week
                </p>
                <p>
                  <span>{countSubjects()}</span>subjects
                </p>
                <p>
                  <span>{countTeachers()}</span>teachers
                </p>
                <p>
                  <span>{countTodayCovers()}</span>covers today
                </p>
              </div>

              <div className="section-header">
                <h3 className="section-title">TIMETABLE</h3>

                <button
                  className="btn-main manage-btn"
                  onClick={() => navigate(`/classes/${classId}/sessions`)}
                >
                  <TbCalendarCog /> Manage Timetable
                </button>
              </div>

              {periods.length === 0 ? (
                <p className="muted">No periods yet.</p>
              ) : (
                <Timetable
                  periods={periods}
                  sessions={sessions}
                  homeroomName={
                    oneClass.homeroomTeacher
                      ? oneClass.homeroomTeacher.name
                      : null
                  }
                  homeroomRoom={oneClass.homeRoom.name}
                  covers={covers}
                />
              )}
            </>
          )}
        </>
      ) : null}
    </div>
  );
}

export default ClassDetails;
