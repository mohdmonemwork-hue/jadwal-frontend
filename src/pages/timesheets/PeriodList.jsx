import "../../CSS/Timesheet.css";
import { useState, useEffect } from "react";
import { Link, useParams } from "react-router";
import toast from "react-hot-toast";
import { TbEdit, TbTrash, TbBook, TbCoffee, TbHome } from "react-icons/tb";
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
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");

  const { timeSheetId } = useParams();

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
    setShowForm(false);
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
    setShowForm(true);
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
        toast.success(`${formData.name || "Period"} saved`);
      } else {
        await createPeriod(periodData);
        toast.success(`${formData.name || "Period"} added`);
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

      toast.success(`${onePeriod.name || "Period"} deleted`);
      setError("");
      loadPeriods();
    } catch (err) {
      setError(err.response.data.message);
    }
  }

  function getRowClass(onePeriod) {
    if (onePeriod._id === editingId) {
      return "editing";
    }

    if (onePeriod.kind !== "Class") {
      return "shaded";
    }

    return null;
  }

  return (
    <div className="page period-list">
      {timeSheet ? (
        <>
          <div className="profile-banner">
            <Link to={`/timesheets/${timeSheetId}`} className="back-link">
              Back to {timeSheet.name}
            </Link>

            <div className="banner-row">
              <div>
                <h2 className="banner-name">Manage Periods</h2>
                <p className="banner-info">
                  {timeSheet.name} - {periods.length} periods
                </p>
              </div>

              {!showForm ? (
                <button className="btn-main" onClick={() => setShowForm(true)}>
                  + Add Period
                </button>
              ) : null}
            </div>
          </div>

          {error ? <p className="error">{error}</p> : null}

          <div
            className={showForm ? "period-layout with-form" : "period-layout"}
          >
            {showForm ? (
              <form className="form-card period-form" onSubmit={handleSubmit}>
                <h3 className="form-title">
                  {editingId ? "Edit period" : "Add period"}
                </h3>

                <div className="number-row">
                  <div>
                    <label htmlFor="number">#</label>
                    <input
                      type="number"
                      value={formData.number}
                      onChange={handleChange}
                      name="number"
                      id="number"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="name">Name</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={handleChange}
                      name="name"
                      id="name"
                      placeholder="Break 1"
                    />
                  </div>
                </div>

                <p className="form-label">Kind</p>
                <div className="chips kind-chips">
                  <label
                    className={
                      formData.kind === "Class"
                        ? "kind-chip selected"
                        : "kind-chip"
                    }
                  >
                    <input
                      type="radio"
                      name="kind"
                      value="Class"
                      checked={formData.kind === "Class"}
                      onChange={handleChange}
                    />
                    <TbBook /> Class
                  </label>

                  <label
                    className={
                      formData.kind === "Break"
                        ? "kind-chip selected"
                        : "kind-chip"
                    }
                  >
                    <input
                      type="radio"
                      name="kind"
                      value="Break"
                      checked={formData.kind === "Break"}
                      onChange={handleChange}
                    />
                    <TbCoffee /> Break
                  </label>

                  <label
                    className={
                      formData.kind === "Homeroom"
                        ? "kind-chip selected"
                        : "kind-chip"
                    }
                  >
                    <input
                      type="radio"
                      name="kind"
                      value="Homeroom"
                      checked={formData.kind === "Homeroom"}
                      onChange={handleChange}
                    />
                    <TbHome /> Homeroom
                  </label>
                </div>

                <div className="form-row">
                  <div>
                    <label htmlFor="startTime">Start</label>
                    <input
                      type="time"
                      value={formData.startTime}
                      onChange={handleChange}
                      name="startTime"
                      id="startTime"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="endTime">End</label>
                    <input
                      type="time"
                      value={formData.endTime}
                      onChange={handleChange}
                      name="endTime"
                      id="endTime"
                      required
                    />
                  </div>
                </div>

                <button className="btn-main">
                  {editingId ? "Save" : "Add Period"}
                </button>
                <button type="button" className="btn-text" onClick={clearForm}>
                  Cancel
                </button>
              </form>
            ) : null}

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
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {periods.map((onePeriod) => (
                    <tr key={onePeriod._id} className={getRowClass(onePeriod)}>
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
                      <td className="row-buttons">
                        <button
                          className="row-edit"
                          onClick={() => handleEdit(onePeriod)}
                          title="Edit"
                        >
                          <TbEdit />
                        </button>
                        <button
                          className="row-delete"
                          onClick={() => handleDelete(onePeriod)}
                          title="Delete"
                        >
                          <TbTrash />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      ) : null}
    </div>
  );
}

export default PeriodList;
