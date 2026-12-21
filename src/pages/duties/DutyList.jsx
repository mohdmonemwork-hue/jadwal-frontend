import { useState, useEffect } from "react";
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
      } else {
        await createDuty(formData);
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

  function getTeacherNames(oneDuty) {
    let names = "";

    for (let oneStaff of oneDuty.staff) {
      if (names !== "") {
        names = names + ", ";
      }

      names = names + oneStaff.name;
    }

    return names;
  }

  const freeStaff = staff.filter((oneStaff) => !getBusyPlace(oneStaff));

  const busyStaff = staff.filter((oneStaff) => getBusyPlace(oneStaff));

  const breakPeriods = periods.filter(
    (onePeriod) => onePeriod.kind === "Break",
  );

  return (
    <div className="page duty-list">
      <h1>Duties</h1>
      <p className="error">{error}</p>

      {user && !showForm ? (
        <button onClick={() => setShowForm(true)}>+ Add Duty</button>
      ) : null}

      {user && showForm ? (
        <form onSubmit={handleSubmit}>
          <label htmlFor="day">Day:</label>
          <select
            value={formData.day}
            onChange={handleTimeChange}
            name="day"
            id="day"
            required
          >
            <option value="">Select a day</option>
            {days.map((day) => (
              <option key={day} value={day}>
                {day}
              </option>
            ))}
          </select>

          <label htmlFor="period">Break:</label>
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

          <label htmlFor="room">Area:</label>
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

          <p>Teachers:</p>
          {freeStaff.map((oneStaff) => (
            <label key={oneStaff._id}>
              <input
                type="checkbox"
                value={oneStaff._id}
                checked={isStaffChecked(oneStaff._id)}
                onChange={handleStaffChange}
              />
              {oneStaff.name}
            </label>
          ))}
          {busyStaff.length > 0 ? <hr /> : null}
          {busyStaff.map((oneStaff) => (
            <label key={oneStaff._id} className="busy">
              <input type="checkbox" value={oneStaff._id} disabled />
              {oneStaff.name} ({getBusyPlace(oneStaff)})
            </label>
          ))}

          <button>{editingId ? "Save" : "Add Duty"}</button>
          <button type="button" onClick={clearForm}>
            Cancel
          </button>
        </form>
      ) : null}

      {days.map((day) => (
        <div key={day}>
          <h2>{day}</h2>

          {getDayBreaks(day).length === 0 ? <p>No duties</p> : null}

          {getDayBreaks(day).map((onePeriod) => (
            <div key={onePeriod._id}>
              <h3>
                {onePeriod.name} ({onePeriod.startTime}-{onePeriod.endTime})
              </h3>

              {getBreakDuties(day, onePeriod._id).map((oneDuty) => (
                <p key={oneDuty._id}>
                  <b>{oneDuty.room.name}:</b> {getTeacherNames(oneDuty)}
                  {user ? (
                    <>
                      <button onClick={() => handleEdit(oneDuty)}>Edit</button>
                      <button onClick={() => handleDelete(oneDuty)}>
                        Delete
                      </button>
                    </>
                  ) : null}
                </p>
              ))}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export default DutyList;
