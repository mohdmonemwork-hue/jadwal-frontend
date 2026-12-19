import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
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
      if (oneCover.absence.date === new Date().toLocaleDateString("en-CA")) {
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
      <h1>Class Details</h1>
      <p className="error">{error}</p>

      {oneClass ? (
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

              <label htmlFor="homeRoom">Home Room:</label>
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
                    {oneRoom.name} (home room of {getRoomClass(oneRoom._id)})
                  </option>
                ))}
              </select>

              <label htmlFor="homeroomTeacher">Homeroom Teacher:</label>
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
                    {oneStaff.name} (homeroom of {getTeacherClass(oneStaff._id)}
                    )
                  </option>
                ))}
              </select>

              <label htmlFor="timeSheet">Time Sheet:</label>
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

              <button>Save</button>
              <button type="button" onClick={() => setIsEditing(false)}>
                Cancel
              </button>
            </form>
          ) : (
            <>
              <h2>{oneClass.name}</h2>
              <p>
                <b>Home Room:</b> {oneClass.homeRoom.name}
              </p>
              <p>
                <b>Homeroom Teacher:</b>{" "}
                {oneClass.homeroomTeacher
                  ? oneClass.homeroomTeacher.name
                  : "None"}
              </p>
              <p>
                <b>Time Sheet:</b> {oneClass.timeSheet.name}
              </p>
              <h3>Timetable</h3>

              {periods.length === 0 ? (
                <p> no periods yet</p>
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

              <button onClick={() => navigate(`/classes/${classId}/sessions`)}>
                Manage Timetable
              </button>

              <button onClick={handleEdit}>Edit</button>

              <button onClick={handleDelete}>Delete</button>
            </>
          )}
        </>
      ) : null}
    </div>
  );
}

export default ClassDetails;
