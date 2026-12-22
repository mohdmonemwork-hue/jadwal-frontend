import "../../CSS/Timesheet.css";
import { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router";
import toast from "react-hot-toast";
import {
  TbEdit,
  TbListDetails,
  TbBook,
  TbCoffee,
  TbHome,
} from "react-icons/tb";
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
      toast.success(`${formData.name} saved`);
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

  function getDayStart() {
    let dayStart = "";

    for (let onePeriod of periods) {
      if (dayStart === "" || onePeriod.startTime < dayStart) {
        dayStart = onePeriod.startTime;
      }
    }

    return dayStart;
  }

  function getDayEnd() {
    let dayEnd = "";

    for (let onePeriod of periods) {
      if (dayEnd === "" || onePeriod.endTime > dayEnd) {
        dayEnd = onePeriod.endTime;
      }
    }

    return dayEnd;
  }

  function getLength(period) {
    const start =
      Number(period.startTime.split(":")[0]) * 60 +
      Number(period.startTime.split(":")[1]);
    const end =
      Number(period.endTime.split(":")[0]) * 60 +
      Number(period.endTime.split(":")[1]);
    return end - start;
  }

  return (
    <div className="page timesheet-details">
      {timeSheet ? (
        <>
          <div className="profile-banner">
            <Link to="/timesheets" className="back-link">
              Back to Time Sheets
            </Link>

            <div className="banner-row">
              <div>
                <h2 className="banner-name">{timeSheet.name}</h2>
                <p className="banner-info">
                  {periods.length} periods
                  {periods.length > 0
                    ? ` - ${getDayStart()} - ${getDayEnd()}`
                    : null}
                </p>
              </div>

              {user ? (
                <div className="banner-buttons">
                  <button className="banner-edit" onClick={handleEdit}>
                    <TbEdit /> Edit
                  </button>
                  <button className="banner-delete" onClick={handleDelete}>
                    Delete
                  </button>
                </div>
              ) : null}
            </div>
          </div>

          {error ? <p className="error">{error}</p> : null}

          {isEditing ? (
            <form className="form-card" onSubmit={handleSubmit}>
              <label htmlFor="name">Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={handleChange}
                name="name"
                id="name"
                required
              />

              <button className="btn-main">Save</button>
              <button
                type="button"
                className="btn-text"
                onClick={() => setIsEditing(false)}
              >
                Cancel
              </button>
            </form>
          ) : null}

          <div className="section-header">
            <h3 className="section-title">PERIODS</h3>

            <button
              className="btn-main manage-btn"
              onClick={() => navigate(`/timesheets/${timeSheetId}/periods`)}
            >
              <TbListDetails /> Manage Periods
            </button>
          </div>

          {periods.length === 0 ? (
            <p className="muted">No periods yet.</p>
          ) : (
            <table className="period-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Kind</th>
                  <th>Name</th>
                  <th>Start</th>
                  <th>End</th>
                  <th>Length</th>
                </tr>
              </thead>
              <tbody>
                {periods.map((onePeriod) => (
                  <tr
                    key={onePeriod._id}
                    className={onePeriod.kind === "Class" ? null : "shaded"}
                  >
                    <td>{onePeriod.number}</td>
                    <td>
                      <span className="kind">
                        {onePeriod.kind === "Class" ? <TbBook /> : null}
                        {onePeriod.kind === "Break" ? <TbCoffee /> : null}
                        {onePeriod.kind === "Homeroom" ? <TbHome /> : null}
                        {onePeriod.kind}
                      </span>
                    </td>
                    <td>{onePeriod.name}</td>
                    <td>{onePeriod.startTime}</td>
                    <td>{onePeriod.endTime}</td>
                    <td className="muted">{getLength(onePeriod)} min</td>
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
