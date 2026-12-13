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
      loadClasses();
    } catch (err) {
      setError(err.response.data.message);
    }
  }

  return (
    <div className="page class-list">
      <h1>Classes</h1>
      <p className="error">{error}</p>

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
          {rooms.map((oneRoom) => (
            <option key={oneRoom._id} value={oneRoom._id}>
              {oneRoom.name}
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
          {staff.map((oneStaff) => (
            <option key={oneStaff._id} value={oneStaff._id}>
              {oneStaff.name}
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
      </form>

      {classes.length === 0 ? <p>No classes yet.</p> : null}

      {classes.map((oneClass) => (
        <div key={oneClass._id}>
          <h2>{oneClass.name}</h2>
          <Link to={`/classes/${oneClass._id}`}>Class Details</Link>
        </div>
      ))}
    </div>
  );
}

export default ClassList;
