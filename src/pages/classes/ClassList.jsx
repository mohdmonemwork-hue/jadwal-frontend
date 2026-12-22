import "../../CSS/Class.css";
import { useState, useEffect } from "react";
import { Link } from "react-router";
import toast from "react-hot-toast";
import { TbArrowRight, TbDoor, TbUser, TbSearch } from "react-icons/tb";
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
  const [search, setSearch] = useState("");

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
      toast.success(`${formData.name} added`);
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

  function handleSearchChange(event) {
    setSearch(event.target.value);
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

  const shownClasses = classes.filter(
    (oneClass) =>
      oneClass.name.toLowerCase().includes(search.toLowerCase()) ||
      oneClass.homeRoom.name.toLowerCase().includes(search.toLowerCase()) ||
      (oneClass.homeroomTeacher &&
        oneClass.homeroomTeacher.name
          .toLowerCase()
          .includes(search.toLowerCase())),
  );

  return (
    <div className="page class-list">
      <div className="page-header">
        <h1>Classes</h1>

        <div className="header-buttons">
          <div className="search-box">
            <TbSearch />
            <input
              type="text"
              value={search}
              onChange={handleSearchChange}
              placeholder="Search classes"
            />
          </div>

          {!showForm ? (
            <button className="btn-main" onClick={() => setShowForm(true)}>
              + Add Class
            </button>
          ) : null}
        </div>
      </div>

      {error ? <p className="error">{error}</p> : null}

      {showForm ? (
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
                placeholder="2A"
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
                    {oneRoom.name} (home room of {getRoomClass(oneRoom._id)})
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
                    {oneStaff.name} (homeroom of {getTeacherClass(oneStaff._id)}
                    )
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

          <button className="btn-main">Add Class</button>
          <button type="button" className="btn-text" onClick={handleCancel}>
            Cancel
          </button>
        </form>
      ) : null}

      {classes.length === 0 ? <p className="muted">No classes yet.</p> : null}

      {classes.length > 0 && shownClasses.length === 0 ? (
        <p className="muted">No classes match your search.</p>
      ) : null}

      <div className="class-grid">
        {shownClasses.map((oneClass) => (
          <Link
            key={oneClass._id}
            to={`/classes/${oneClass._id}`}
            className="class-card"
          >
            <div className="class-band">
              {oneClass.name}
              <TbArrowRight />
            </div>

            <div className="class-body">
              <p className="class-line">
                <TbDoor /> {oneClass.homeRoom.name}
              </p>

              {oneClass.homeroomTeacher ? (
                <p className="class-line">
                  <TbUser /> {oneClass.homeroomTeacher.name}
                </p>
              ) : (
                <p className="class-line muted">
                  <TbUser /> No homeroom teacher
                </p>
              )}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default ClassList;
