import "../../CSS/Duty.css";
import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { TbEdit, TbTrash, TbMapPin } from "react-icons/tb";
import {
  getAllDuties,
  createDuty,
  updateDuty,
  deleteDuty,
} from "../../services/dutyService";
import { getAllPeriods } from "../../services/periodService";
import { getAllTimeSheets } from "../../services/timeSheetService";
import { getAllRooms } from "../../services/roomService";
import { getAllStaff } from "../../services/staffService";
import { getAllSessions } from "../../services/sessionService";

function DutyList({ user }) {
  const [duties, setDuties] = useState([]);
  const [periods, setPeriods] = useState([]);
  const [timeSheets, setTimeSheets] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [staff, setStaff] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    day: "",
    period: "",
    room: "",
    staff: [],
  });
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);

  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"];
  const today = new Date().toLocaleDateString("en-US", { weekday: "long" });

  async function loadDuties() {
    const response = await getAllDuties();
    setDuties(response);

    const allPeriods = await getAllPeriods();
    setPeriods(allPeriods);

    const allTimeSheets = await getAllTimeSheets();
    setTimeSheets(allTimeSheets);

    const allRooms = await getAllRooms();
    setRooms(allRooms);

    const allStaff = await getAllStaff();
    setStaff(allStaff);

    const allSessions = await getAllSessions();
    setSessions(allSessions);
  }

  useEffect(() => {
    loadDuties();
  }, []);

  function handleChange(event) {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  }

  function handleTimeChange(event) {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
      staff: [],
    });
  }

  function isStaffChecked(staffId) {
    for (let oneId of formData.staff) {
      if (oneId === staffId) {
        return true;
      }
    }

    return false;
  }

  function handleStaffChange(event) {
    const selectedStaff = [];

    for (let oneId of formData.staff) {
      if (oneId !== event.target.value) {
        selectedStaff.push(oneId);
      }
    }

    if (event.target.checked) {
      selectedStaff.push(event.target.value);
    }

    setFormData({ ...formData, staff: selectedStaff });
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (formData.staff.length === 0) {
      setError("Pick at least one teacher");
      return;
    }

    try {
      if (editingId) {
        await updateDuty(editingId, formData);
        toast.success("Duty saved");
      } else {
        await createDuty(formData);
        toast.success("Duty added");
      }

      clearForm();
      loadDuties();
    } catch (err) {
      setError(err.response.data.message);
    }
  }

  function clearForm() {
    setFormData({
      day: "",
      period: "",
      room: "",
      staff: [],
    });
    setEditingId(null);
    setError("");
    setShowForm(false);
  }

  function handleEdit(oneDuty) {
    const dutyStaff = [];

    for (let oneStaff of oneDuty.staff) {
      dutyStaff.push(oneStaff._id);
    }

    setFormData({
      day: oneDuty.day,
      period: oneDuty.period._id,
      room: oneDuty.room._id,
      staff: dutyStaff,
    });
    setEditingId(oneDuty._id);
    setError("");
    setShowForm(true);
  }

  async function handleDelete(oneDuty) {
    if (!window.confirm(`Delete ${oneDuty.room.name} on ${oneDuty.day}?`)) {
      return;
    }

    try {
      await deleteDuty(oneDuty._id);
      toast.success("Duty deleted");
      clearForm();
      loadDuties();
    } catch (err) {
      setError(err.response.data.message);
    }
  }

  function isSameTime(day, startTime, endTime) {
    for (let onePeriod of periods) {
      if (onePeriod._id === formData.period) {
        return (
          day === formData.day &&
          startTime < onePeriod.endTime &&
          endTime > onePeriod.startTime
        );
      }
    }

    return false;
  }

  function getBusyPlace(oneStaff) {
    for (let oneSession of sessions) {
      if (
        oneSession.staff._id === oneStaff._id &&
        isSameTime(
          oneSession.day,
          oneSession.period.startTime,
          oneSession.period.endTime,
        )
      ) {
        return "AT " + oneSession.class.name;
      }
    }

    for (let oneDuty of duties) {
      for (let dutyStaff of oneDuty.staff) {
        if (
          oneDuty._id !== editingId &&
          dutyStaff._id === oneStaff._id &&
          isSameTime(
            oneDuty.day,
            oneDuty.period.startTime,
            oneDuty.period.endTime,
          )
        ) {
          return "duty at " + oneDuty.room.name;
        }
      }
    }

    return null;
  }

  function getTimeSheetName(timeSheetId) {
    for (let oneTimeSheet of timeSheets) {
      if (oneTimeSheet._id === timeSheetId) {
        return oneTimeSheet.name;
      }
    }

    return "";
  }

  function getDayBreaks(day) {
    const dayBreaks = [];

    for (let oneDuty of duties) {
      if (oneDuty.day === day) {
        let alreadyAdded = false;

        for (let onePeriod of dayBreaks) {
          if (onePeriod._id === oneDuty.period._id) {
            alreadyAdded = true;
          }
        }

        if (!alreadyAdded) {
          dayBreaks.push(oneDuty.period);
        }
      }
    }

    return dayBreaks;
  }

  function getBreakDuties(day, periodId) {
    const breakDuties = [];

    for (let oneDuty of duties) {
      if (oneDuty.day === day && oneDuty.period._id === periodId) {
        breakDuties.push(oneDuty);
      }
    }

    return breakDuties;
  }

  const freeStaff = staff.filter((oneStaff) => !getBusyPlace(oneStaff));

  const busyStaff = staff.filter((oneStaff) => getBusyPlace(oneStaff));

  const breakPeriods = periods.filter(
    (onePeriod) => onePeriod.kind === "Break",
  );

  return (
    <div className="page duty-list">
      <div className="page-header">
        <h1>Duties</h1>

        {user && !showForm ? (
          <button className="btn-main" onClick={() => setShowForm(true)}>
            + Add Duty
          </button>
        ) : null}
      </div>

      {error ? <p className="error">{error}</p> : null}

      <div
        className={user && showForm ? "duty-layout with-form" : "duty-layout"}
      >
        {user && showForm ? (
          <form className="form-card duty-form" onSubmit={handleSubmit}>
            <h3 className="form-title">
              {editingId ? "Edit duty" : "Add duty"}
            </h3>

            <p className="form-label">Day</p>
            <div className="chips pick-chips">
              {days.map((day) => (
                <label
                  key={day}
                  className={
                    formData.day === day ? "pick-chip selected" : "pick-chip"
                  }
                >
                  <input
                    type="radio"
                    name="day"
                    value={day}
                    checked={formData.day === day}
                    onChange={handleTimeChange}
                    required
                  />
                  {day.slice(0, 3)}
                </label>
              ))}
            </div>

            <label htmlFor="period">Break</label>
            <select
              value={formData.period}
              onChange={handleTimeChange}
              name="period"
              id="period"
              required
            >
              <option value="">Select a break</option>
              {breakPeriods.map((onePeriod) => (
                <option key={onePeriod._id} value={onePeriod._id}>
                  {onePeriod.name} - {getTimeSheetName(onePeriod.timeSheet)} (
                  {onePeriod.startTime})
                </option>
              ))}
            </select>

            <label htmlFor="room">Area</label>
            <select
              value={formData.room}
              onChange={handleChange}
              name="room"
              id="room"
              required
            >
              <option value="">Select an area</option>
              {rooms.map((oneRoom) => (
                <option key={oneRoom._id} value={oneRoom._id}>
                  {oneRoom.name}
                </option>
              ))}
            </select>

            <p className="form-label">Teachers</p>
            <div className="chips pick-chips">
              {freeStaff.map((oneStaff) => (
                <label
                  key={oneStaff._id}
                  className={
                    isStaffChecked(oneStaff._id)
                      ? "pick-chip selected"
                      : "pick-chip"
                  }
                >
                  <input
                    type="checkbox"
                    value={oneStaff._id}
                    checked={isStaffChecked(oneStaff._id)}
                    onChange={handleStaffChange}
                  />
                  {oneStaff.name}
                </label>
              ))}

              {busyStaff.map((oneStaff) => (
                <span key={oneStaff._id} className="pick-chip busy">
                  {oneStaff.name} · {getBusyPlace(oneStaff)}
                </span>
              ))}
            </div>

            <button className="btn-main">
              {editingId ? "Save" : "Add Duty"}
            </button>
            <button type="button" className="btn-text" onClick={clearForm}>
              Cancel
            </button>
          </form>
        ) : null}

        <div className="day-cards">
          {days.map((day) => (
            <div
              key={day}
              className={day === today ? "day-card today" : "day-card"}
            >
              <h2 className="day-name">
                {day}
                {day === today ? (
                  <span className="today-label">TODAY</span>
                ) : null}
              </h2>

              {getDayBreaks(day).length === 0 ? (
                <p className="muted">No duties</p>
              ) : null}

              <div className="break-grid">
                {getDayBreaks(day).map((onePeriod) => (
                  <div key={onePeriod._id} className="break-group">
                    <p className="break-title">
                      {onePeriod.name} · {onePeriod.startTime}–
                      {onePeriod.endTime}
                    </p>

                    {getBreakDuties(day, onePeriod._id).map((oneDuty) => (
                      <div key={oneDuty._id} className="duty-row">
                        <div>
                          <span className="area-tag">
                            <TbMapPin /> {oneDuty.room.name}
                          </span>

                          {oneDuty.staff.map((oneStaff) => (
                            <span key={oneStaff._id} className="teacher-chip">
                              {oneStaff.name}
                            </span>
                          ))}
                        </div>

                        {user ? (
                          <div className="row-buttons">
                            <button
                              className="row-edit"
                              onClick={() => handleEdit(oneDuty)}
                              title="Edit"
                            >
                              <TbEdit />
                            </button>
                            <button
                              className="row-delete"
                              onClick={() => handleDelete(oneDuty)}
                              title="Delete"
                            >
                              <TbTrash />
                            </button>
                          </div>
                        ) : null}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default DutyList;
