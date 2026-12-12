import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import { getTimeSheetById } from "../../services/timeSheetService";
import {
  getAllPeriods,
  createPeriod,
  updatePeriod,
  deletePeriod,
} from "../../services/periodService";

function PeriodList() {
  const [timeSheet, setTimeSheet] = useState(null);
  const [periods, setPeriods] = useState([]);
  const [formData, setFormData] = useState({
    number: "",
    kind: "Class",
    name: "",
    startTime: "",
    endTime: "",
  });
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  const { timeSheetId } = useParams();
  const navigate = useNavigate();

  async function loadPeriods() {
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
    loadPeriods();
  }, []);

  function handleChange(event) {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  }

  function clearForm() {
    setFormData({
      number: "",
      kind: "Class",
      name: "",
      startTime: "",
      endTime: "",
    });
    setEditingId(null);
  }

  function handleEdit(onePeriod) {
    setFormData({
      number: onePeriod.number,
      kind: onePeriod.kind,
      name: onePeriod.name || "",
      startTime: onePeriod.startTime,
      endTime: onePeriod.endTime,
    });
    setEditingId(onePeriod._id);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    try {
      const periodData = {
        timeSheet: timeSheetId,
        number: Number(formData.number),
        kind: formData.kind,
        name: formData.name,
        startTime: formData.startTime,
        endTime: formData.endTime,
      };

      if (editingId) {
        await updatePeriod(editingId, periodData);
      } else {
        await createPeriod(periodData);
      }

      clearForm();
      setError("");
      loadPeriods();
    } catch (err) {
      setError(err.response.data.message);
    }
  }

  async function handleDelete(onePeriod) {
    if (!window.confirm(`Delete period ${onePeriod.number}?`)) {
      return;
    }

    try {
      await deletePeriod(onePeriod._id);

      if (editingId === onePeriod._id) {
        clearForm();
      }

      setError("");
      loadPeriods();
    } catch (err) {
      setError(err.response.data.message);
    }
  }

  return (
    <div className="page period-list">
      <h1>Periods</h1>
      <p className="error">{error}</p>

      {timeSheet ? (
        <>
          <h2>{timeSheet.name}</h2>

          <button onClick={() => navigate(`/timesheets/${timeSheetId}`)}>
            Back to Time Sheet
          </button>

          <form onSubmit={handleSubmit}>
            <label htmlFor="number">#:</label>
            <input
              type="number"
              value={formData.number}
              onChange={handleChange}
              name="number"
              id="number"
              required
            />

            <label htmlFor="kind">Kind:</label>
            <select
              value={formData.kind}
              onChange={handleChange}
              name="kind"
              id="kind"
            >
              <option value="Class">Class</option>
              <option value="Break">Break</option>
              <option value="Homeroom">Homeroom</option>
            </select>

            <label htmlFor="name">Name:</label>
            <input
              type="text"
              value={formData.name}
              onChange={handleChange}
              name="name"
              id="name"
              placeholder="Break 1"
            />

            <label htmlFor="startTime">Start:</label>
            <input
              type="time"
              value={formData.startTime}
              onChange={handleChange}
              name="startTime"
              id="startTime"
              required
            />

            <label htmlFor="endTime">End:</label>
            <input
              type="time"
              value={formData.endTime}
              onChange={handleChange}
              name="endTime"
              id="endTime"
              required
            />

            <button>{editingId ? "Save" : "Add Period"}</button>

            {editingId ? (
              <button type="button" onClick={clearForm}>
                Cancel
              </button>
            ) : null}
          </form>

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
                  <th></th>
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
                    <td>
                      <button onClick={() => handleEdit(onePeriod)}>
                        Edit
                      </button>
                      <button onClick={() => handleDelete(onePeriod)}>
                        Delete
                      </button>
                    </td>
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

export default PeriodList;
