import { useState, useEffect } from "react";
import {
  getAllAbsences,
  createAbsence,
  deleteAbsence,
} from "../../services/absenceService";
import { getAllStaff } from "../../services/staffService";
import { getAllSessions } from "../../services/sessionService";
import { getAllPeriods } from "../../services/periodService";
import {
  getAllCovers,
  createCover,
  updateCover,
  deleteCover,
} from "../../services/coverService";
import { getAllDuties } from "../../services/dutyService";
import { sendCoverEmail } from "../../services/emailService";

function AbsenceList() {
  const [absences, setAbsences] = useState([]);
  const [staff, setStaff] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [periods, setPeriods] = useState([]);
  const [covers, setCovers] = useState([]);
  const [duties, setDuties] = useState([]);
  const [substitutes, setSubstitutes] = useState({});
  const [changingId, setChangingId] = useState(null);
  const [formData, setFormData] = useState({ staff: "" });
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);

  const now = new Date();
  const today = now.toLocaleDateString("en-CA");
  const todayName = now.toLocaleDateString("en-US", { weekday: "long" });

  async function loadAbsences() {
    const allAbsences = await getAllAbsences();
    const todayAbsences = [];

    for (let oneAbsence of allAbsences) {
      if (oneAbsence.date === today) {
        todayAbsences.push(oneAbsence);
      }
    }

    setAbsences(todayAbsences);

    const allStaff = await getAllStaff();
    setStaff(allStaff);

    const allSessions = await getAllSessions();
    setSessions(allSessions);

    const allPeriods = await getAllPeriods();
    setPeriods(allPeriods);

    const allCovers = await getAllCovers();
    const todayCovers = [];

    for (let oneCover of allCovers) {
      if (oneCover.absence.date === today) {
        todayCovers.push(oneCover);
      }
    }

    setCovers(todayCovers);

    const allDuties = await getAllDuties();
    setDuties(allDuties);
  }

  useEffect(() => {
    loadAbsences();
  }, []);

  function handleChange(event) {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    try {
      await createAbsence({ staff: formData.staff, date: today });
      setFormData({ staff: "" });
      setError("");
      setShowForm(false);
      loadAbsences();
    } catch (err) {
      setError(err.response.data.message);
    }
  }

  function handleCancel() {
    setFormData({ staff: "" });
    setError("");
    setShowForm(false);
  }

  async function handleDelete(oneAbsence) {
    if (!window.confirm(`Delete ${oneAbsence.staff.name}'s absence?`)) {
      return;
    }

    try {
      await deleteAbsence(oneAbsence._id);
      setError("");
      loadAbsences();
    } catch (err) {
      setError(err.response.data.message);
    }
  }

  function handleSubstituteChange(event) {
    setSubstitutes({ ...substitutes, [event.target.name]: event.target.value });
  }

  function getCover(oneAbsence, oneSession) {
    for (let oneCover of covers) {
      if (
        oneCover.absence._id === oneAbsence._id &&
        oneCover.session._id === oneSession._id
      ) {
        return oneCover;
      }
    }

    return null;
  }

  function handleChangeClick(oneCover, oneSession) {
    setSubstitutes({
      ...substitutes,
      [oneSession._id]: oneCover.substitute._id,
    });
    setChangingId(oneSession._id);
  }

  async function handleSaveCover(oneAbsence, oneSession) {
    if (!substitutes[oneSession._id]) {
      setError("Pick a substitute");
      return;
    }

    const coverData = {
      absence: oneAbsence._id,
      session: oneSession._id,
      substitute: substitutes[oneSession._id],
    };

    try {
      const oneCover = getCover(oneAbsence, oneSession);

      if (oneCover) {
        await updateCover(oneCover._id, coverData);
      } else {
        await createCover(coverData);
      }

      setChangingId(null);
      setError("");
      loadAbsences();
    } catch (err) {
      setError(err.response.data.message);
    }
  }

  async function handleSendEmail(oneCover) {
    try {
      const response = await sendCoverEmail(oneCover._id);
      window.alert(response.message);
    } catch (err) {
      setError(err.response.data.message);
    }
  }

  async function handleRemoveCover(oneCover) {
    if (
      !window.confirm(`Remove ${oneCover.substitute.name} from this lesson?`)
    ) {
      return;
    }

    try {
      await deleteCover(oneCover._id);
      setError("");
      loadAbsences();
    } catch (err) {
      setError(err.response.data.message);
    }
  }

  function getSession(sessionId) {
    for (let oneSession of sessions) {
      if (oneSession._id === sessionId) {
        return oneSession;
      }
    }

    return null;
  }

  function isSameTime(firstPeriod, secondPeriod) {
    return (
      firstPeriod.startTime < secondPeriod.endTime &&
      firstPeriod.endTime > secondPeriod.startTime
    );
  }

  function getBusyReason(oneStaff, oneSession) {
    if (isAbsent(oneStaff._id)) {
      return "absent";
    }

    for (let otherSession of sessions) {
      if (
        otherSession.staff._id === oneStaff._id &&
        otherSession.day === todayName &&
        isSameTime(otherSession.period, oneSession.period)
      ) {
        return "AT " + otherSession.class.name;
      }
    }

    for (let oneCover of covers) {
      const coveredSession = getSession(oneCover.session._id);

      if (
        coveredSession &&
        coveredSession._id !== oneSession._id &&
        oneCover.substitute._id === oneStaff._id &&
        isSameTime(coveredSession.period, oneSession.period)
      ) {
        return "covering " + coveredSession.class.name;
      }
    }

    for (let oneDuty of duties) {
      for (let dutyStaff of oneDuty.staff) {
        if (
          dutyStaff._id === oneStaff._id &&
          oneDuty.day === todayName &&
          isSameTime(oneDuty.period, oneSession.period)
        ) {
          return "duty at " + oneDuty.room.name;
        }
      }
    }

    return null;
  }

  function getFreeStaff(oneSession) {
    return staff.filter((oneStaff) => !getBusyReason(oneStaff, oneSession));
  }

  function getBusyStaff(oneSession) {
    return staff.filter((oneStaff) => getBusyReason(oneStaff, oneSession));
  }

  function isAbsent(staffId) {
    for (let oneAbsence of absences) {
      if (oneAbsence.staff._id === staffId) {
        return true;
      }
    }

    return false;
  }

  function getTodayLessons(staffId) {
    const todayLessons = [];

    for (let onePeriod of periods) {
      for (let oneSession of sessions) {
        if (
          oneSession.staff._id === staffId &&
          oneSession.day === todayName &&
          oneSession.period._id === onePeriod._id
        ) {
          todayLessons.push(oneSession);
        }
      }
    }

    return todayLessons;
  }

  const presentStaff = staff.filter((oneStaff) => !isAbsent(oneStaff._id));

  const absentStaff = staff.filter((oneStaff) => isAbsent(oneStaff._id));

  return (
    <div className="page absence-list">
      <h1>Absences</h1>
      <h2>
        {todayName} {today}
      </h2>
      <p className="error">{error}</p>

      {!showForm ? (
        <button onClick={() => setShowForm(true)}>+ Add Absence</button>
      ) : null}

      {showForm ? (
        <form onSubmit={handleSubmit}>
          <label htmlFor="staff">Teacher:</label>
          <select
            value={formData.staff}
            onChange={handleChange}
            name="staff"
            id="staff"
            required
          >
            <option value="">Select a teacher</option>
            {presentStaff.map((oneStaff) => (
              <option key={oneStaff._id} value={oneStaff._id}>
                {oneStaff.name}
              </option>
            ))}
            {absentStaff.length > 0 ? <hr /> : null}
            {absentStaff.map((oneStaff) => (
              <option
                key={oneStaff._id}
                value={oneStaff._id}
                className="busy"
                disabled
              >
                {oneStaff.name} (absent)
              </option>
            ))}
          </select>

          <button>Add Absence</button>
          <button type="button" onClick={handleCancel}>
            Cancel
          </button>
        </form>
      ) : null}

      {absences.length === 0 ? <p>No absences today.</p> : null}

      {absences.map((oneAbsence) => (
        <div key={oneAbsence._id}>
          <h3>{oneAbsence.staff.name}</h3>

          {getTodayLessons(oneAbsence.staff._id).length === 0 ? (
            <p>No lessons today.</p>
          ) : null}

          {getTodayLessons(oneAbsence.staff._id).map((oneSession) => (
            <p key={oneSession._id}>
              {oneSession.period.startTime}-{oneSession.period.endTime} -{" "}
              {oneSession.class.name} - {oneSession.subject.name} -{" "}
              {oneSession.room.name}
              <br />
              {getCover(oneAbsence, oneSession) &&
              changingId !== oneSession._id ? (
                <>
                  Covered by {getCover(oneAbsence, oneSession).substitute.name}
                  <button
                    onClick={() =>
                      handleChangeClick(
                        getCover(oneAbsence, oneSession),
                        oneSession,
                      )
                    }
                  >
                    Change
                  </button>
                  <button
                    onClick={() =>
                      handleRemoveCover(getCover(oneAbsence, oneSession))
                    }
                  >
                    Remove
                  </button>
                  <button
                    onClick={() =>
                      handleSendEmail(getCover(oneAbsence, oneSession))
                    }
                  >
                    Send email
                  </button>
                </>
              ) : (
                <>
                  <select
                    value={substitutes[oneSession._id] || ""}
                    onChange={handleSubstituteChange}
                    name={oneSession._id}
                  >
                    <option value="">Select a substitute</option>
                    {getFreeStaff(oneSession).map((oneStaff) => (
                      <option key={oneStaff._id} value={oneStaff._id}>
                        {oneStaff.name}
                      </option>
                    ))}
                    {getBusyStaff(oneSession).length > 0 ? <hr /> : null}
                    {getBusyStaff(oneSession).map((oneStaff) => (
                      <option
                        key={oneStaff._id}
                        value={oneStaff._id}
                        className="busy"
                        disabled
                      >
                        {oneStaff.name} ({getBusyReason(oneStaff, oneSession)})
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => handleSaveCover(oneAbsence, oneSession)}
                  >
                    Save
                  </button>
                  {getCover(oneAbsence, oneSession) ? (
                    <button onClick={() => setChangingId(null)}>Cancel</button>
                  ) : null}
                </>
              )}
            </p>
          ))}

          <button onClick={() => handleDelete(oneAbsence)}>Delete</button>
        </div>
      ))}
    </div>
  );
}

export default AbsenceList;
