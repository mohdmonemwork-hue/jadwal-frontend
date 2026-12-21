import { useState, useEffect } from "react";
import {
  getAllTimeSheets,
  createTimeSheet,
} from "../../services/timeSheetService";
import { Link } from "react-router";

function TimeSheetList({ user }) {
  const [timeSheets, setTimeSheets] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
  });
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);

  async function loadTimeSheets() {
    const response = await getAllTimeSheets();
    setTimeSheets(response);
  }

  useEffect(() => {
    loadTimeSheets();
  }, []);

  function handleChange(event) {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    try {
      await createTimeSheet(formData);
      setFormData({
        name: "",
      });
      setError("");
      setShowForm(false);
      loadTimeSheets();
    } catch (err) {
      setError(err.response.data.message);
    }
  }

  function handleCancel() {
    setFormData({
      name: "",
    });
    setError("");
    setShowForm(false);
  }

  return (
    <div className="page timesheet-list">
      <h1>Time Sheets</h1>
      <p className="error">{error}</p>

      {user && !showForm ? (
        <button onClick={() => setShowForm(true)}>+ Add Time Sheet</button>
      ) : null}

      {user && showForm ? (
        <form onSubmit={handleSubmit}>
          <label htmlFor="name">Name:</label>
          <input
            type="text"
            value={formData.name}
            onChange={handleChange}
            name="name"
            id="name"
            placeholder="Years"
            required
          />

          <button>Add Time Sheet</button>
          <button type="button" onClick={handleCancel}>
            Cancel
          </button>
        </form>
      ) : null}

      {timeSheets.length === 0 ? <p>No time sheets yet.</p> : null}

      {timeSheets.map((oneTimeSheet) => (
        <div key={oneTimeSheet._id}>
          <h2>{oneTimeSheet.name}</h2>
          <Link to={`/timesheets/${oneTimeSheet._id}`}>Time Sheet Details</Link>
        </div>
      ))}
    </div>
  );
}

export default TimeSheetList;
