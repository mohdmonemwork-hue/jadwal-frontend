import { useState, useEffect } from "react";
import { Link } from "react-router";
import { getAllClasses, createClass } from "../../services/classService";
import { getAllRooms } from "../../services/roomService";
import { getAllStaff } from "../../services/staffService";
import { getAllTimeSheets } from "../../services/timeSheetService";

function ClassList() {
  const [classes, setClasses] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [staff, setStaff] = useState([]);
  const [timeSheets, setTimeSheets] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    homeRoom: "",
    homeroomTeacher: "",
    timeSheet: "",
  });
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);

  async function loadClasses() {
    const response = await getAllClasses();
    setClasses(response);

    const allRooms = await getAllRooms();
    setRooms(allRooms);

    const allStaff = await getAllStaff();
    setStaff(allStaff);

    const allTimeSheets = await getAllTimeSheets();
    setTimeSheets(allTimeSheets);
  }

  useEffect(() => {
    loadClasses();
  }, []);

  function handleChange(event) {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    try {
      await createClass({
        name: formData.name,
        homeRoom: formData.homeRoom,
        homeroomTeacher: formData.homeroomTeacher || null,
        timeSheet: formData.timeSheet,
      });
      setFormData({
        name: "",
        homeRoom: "",
        homeroomTeacher: "",
        timeSheet: "",
      });
      setError("");
      setShowForm(false);
      loadClasses();
    } catch (err) {
      setError(err.response.data.message);
    }
  }

  function handleCancel() {
    setFormData({
      name: "",
      homeRoom: "",
      homeroomTeacher: "",
      timeSheet: "",
    });
    setError("");
    setShowForm(false);
  }

  function getRoomClass(roomId) {
    for (let oneClass of classes) {
      if (oneClass.homeRoom && oneClass.homeRoom._id === roomId) {
        return oneClass.name;
      }
    }

    return null;
  }

  function getTeacherClass(staffId) {
    for (let oneClass of classes) {
      if (
        oneClass.homeroomTeacher &&
        oneClass.homeroomTeacher._id === staffId
      ) {
        return oneClass.name;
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
    <div className="page class-list">
      <h1>Classes</h1>
      <p className="error">{error}</p>

      {!showForm ? (
        <button onClick={() => setShowForm(true)}>+ Add Class</button>
      ) : null}

      {showForm ? (
        <form onSubmit={handleSubmit}>
          <label htmlFor="name">Name:</label>
          <input
            type="text"
            value={formData.name}
            onChange={handleChange}
            name="name"
            id="name"
            placeholder="2A"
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
                {oneStaff.name} (homeroom of {getTeacherClass(oneStaff._id)})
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

          <button>Add Class</button>
          <button type="button" onClick={handleCancel}>
            Cancel
          </button>
        </form>
      ) : null}

      {classes.length === 0 ? <p>No classes </p> : null}

      {classes.map((oneClass) => (
        <div key={oneClass._id}>
          <h2>{oneClass.name}</h2>
          <p>
            <b>Home Room:</b> {oneClass.homeRoom.name}
          </p>
          {oneClass.homeroomTeacher ? (
            <p>
              <b>Homeroom Teacher:</b> {oneClass.homeroomTeacher.name}
            </p>
          ) : null}
          <Link to={`/classes/${oneClass._id}`}>Class Details</Link>
        </div>
      ))}
    </div>
  );
}

export default ClassList;
