import "../../CSS/Timesheet.css";
import { useState, useEffect } from "react";
import { Link } from "react-router";
import toast from "react-hot-toast";
import { TbClock } from "react-icons/tb";
import {
  getAllTimeSheets,
  createTimeSheet,
} from "../../services/timeSheetService";
import { getAllPeriods } from "../../services/periodService";

function TimeSheetList({ user }) {
  const [timeSheets, setTimeSheets] = useState([]);
  const [periods, setPeriods] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
  });
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);

  async function loadTimeSheets() {
    const response = await getAllTimeSheets();
    setTimeSheets(response);
    const allPeriods = await getAllPeriods();
    setPeriods(allPeriods);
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
      toast.success(`${formData.name} added`);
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

  function countPeriods(timeSheetId) {
    let count = 0;

    for (let onePeriod of periods) {
      if (onePeriod.timeSheet === timeSheetId) {
        count = count + 1;
      }
    }

    return count;
  }

  function getDayStart(timeSheetId) {
    let dayStart = "";

    for (let onePeriod of periods) {
      if (onePeriod.timeSheet === timeSheetId) {
        if (dayStart === "" || onePeriod.startTime < dayStart) {
          dayStart = onePeriod.startTime;
        }
      }
    }

    return dayStart;
  }

  function getDayEnd(timeSheetId) {
    let dayEnd = "";

    for (let onePeriod of periods) {
      if (onePeriod.timeSheet === timeSheetId) {
        if (dayEnd === "" || onePeriod.endTime > dayEnd) {
          dayEnd = onePeriod.endTime;
        }
      }
    }

    return dayEnd;
  }

  function getBarPlace(time) {
    const minutes =
      Number(time.split(":")[0]) * 60 + Number(time.split(":")[1]);
    return ((minutes - 360) / 720) * 100;
  }

  return (
    <div className="page timesheet-list">
      <div className="page-header">
        <h1>Time Sheets</h1>

        {user && !showForm ? (
          <button className="btn-main" onClick={() => setShowForm(true)}>
            + Add Time Sheet
          </button>
        ) : null}
      </div>

      {error ? <p className="error">{error}</p> : null}

      {user && showForm ? (
        <form className="form-card" onSubmit={handleSubmit}>
          <label htmlFor="name">Name</label>
          <input
            type="text"
            value={formData.name}
            onChange={handleChange}
            name="name"
            id="name"
            placeholder="Years"
            required
          />

          <button className="btn-main">Add Time Sheet</button>
          <button type="button" className="btn-text" onClick={handleCancel}>
            Cancel
          </button>
        </form>
      ) : null}

      {timeSheets.length === 0 ? (
        <p className="muted">No time sheets yet.</p>
      ) : null}

      <div className="timesheet-grid">
        {timeSheets.map((oneTimeSheet) => (
          <Link
            key={oneTimeSheet._id}
            to={`/timesheets/${oneTimeSheet._id}`}
            className="timesheet-card"
          >
            <div className="timesheet-band">
              {oneTimeSheet.name}
              <TbClock />
            </div>

            <div className="timesheet-body">
              {countPeriods(oneTimeSheet._id) === 0 ? (
                <p className="timesheet-info">No periods yet</p>
              ) : (
                <>
                  <div className="day-times">
                    <span>{getDayStart(oneTimeSheet._id)}</span>
                    <span>{getDayEnd(oneTimeSheet._id)}</span>
                  </div>

                  <div className="day-bar">
                    <div
                      className="day-fill"
                      style={{
                        left: `${getBarPlace(getDayStart(oneTimeSheet._id))}%`,
                        right: `${100 - getBarPlace(getDayEnd(oneTimeSheet._id))}%`,
                      }}
                    ></div>
                  </div>

                  <p className="timesheet-info">
                    {countPeriods(oneTimeSheet._id)} periods
                  </p>
                </>
              )}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default TimeSheetList;
