import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import {
  getClassById,
  updateClass,
  deleteClass,
} from "../../services/classService";
import { getAllRooms } from "../../services/roomService";
import { getAllStaff } from "../../services/staffService";
import { getAllTimeSheets } from "../../services/timeSheetService";

function ClassDetails() {
  const [oneClass, setOneClass] = useState(null);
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
