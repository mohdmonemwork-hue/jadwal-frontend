import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import {
  getTimeSheetById,
  updateTimeSheet,
  deleteTimeSheet,
} from "../../services/timeSheetService";
import { getAllPeriods } from "../../services/periodService";

function TimeSheetDetails({ user }) {
  const [timeSheet, setTimeSheet] = useState(null);
  const [periods, setPeriods] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
  });
  const [error, setError] = useState("");

  const { timeSheetId } = useParams();
  const navigate = useNavigate();

  async function loadTimeSheet() {
    const response = await getTimeSheetById(timeSheetId);
    setTimeSheet(response);

    const allPeriods = await getAllPeriods();
    const sheetPeriods = [];

    for (let onePeriod of allPeriods) {
      if (onePeriod.timeSheet === timeSheetId) {
        sheetPeriods.push(onePeriod);
      }
    }

    setPeriods(sheetPeriods);
  }

  useEffect(() => {
    loadTimeSheet();
  }, []);

  function handleEdit() {
    setFormData({
      name: timeSheet.name,
    });
    setIsEditing(true);
  }

  function handleChange(event) {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    try {
      await updateTimeSheet(timeSheetId, formData);
      setIsEditing(false);
      setError("");
      loadTimeSheet();
    } catch (err) {
      setError(err.response.data.message);
    }
  }

  async function handleDelete() {
    if (!window.confirm(`Delete ${timeSheet.name} and all its periods?`)) {
      return;
    }

    try {
      await deleteTimeSheet(timeSheetId);
      navigate("/timesheets");
    } catch (err) {
      setError(err.response.data.message);
    }
  }

  return (
    <div className="page timesheet-details">
      <h1>Time Sheet Details</h1>
      <p className="error">{error}</p>

      {timeSheet ? (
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

              <button>Save</button>
              <button type="button" onClick={() => setIsEditing(false)}>
                Cancel
              </button>
            </form>
          ) : (
            <>
              <h2>{timeSheet.name}</h2>

              {user ? (
                <>
                  <button onClick={handleEdit}>Edit</button>
                  <button onClick={handleDelete}>Delete</button>
                </>
              ) : null}
            </>
          )}

          <h3>Periods</h3>

          <button
            onClick={() => navigate(`/timesheets/${timeSheetId}/periods`)}
          >
            Manage Periods
          </button>

          {periods.length === 0 ? (
            <p>No periods yet.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Kind</th>
                  <th>Name</th>
                  <th>Start</th>
                  <th>End</th>
                </tr>
              </thead>
              <tbody>
                {periods.map((onePeriod) => (
                  <tr key={onePeriod._id}>
                    <td>{onePeriod.number}</td>
                    <td>{onePeriod.kind}</td>
                    <td>{onePeriod.name}</td>
                    <td>{onePeriod.startTime}</td>
                    <td>{onePeriod.endTime}</td>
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

export default TimeSheetDetails;
