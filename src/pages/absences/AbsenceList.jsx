import "../../CSS/Absence.css";
import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { TbSwitchHorizontal, TbMail, TbX, TbTrash } from "react-icons/tb";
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
import { getTodayDate } from "../../components/date";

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

  const now = new Date();
  const today = getTodayDate();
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
      toast.success(`${getStaffName(formData.staff)} marked absent`);
      setFormData({ staff: "" });
      setError("");
      loadAbsences();
    } catch (err) {
      setError(err.response.data.message);
    }
  }

  async function handleDelete(oneAbsence) {
    if (!window.confirm(`Delete ${oneAbsence.staff.name}'s absence?`)) {
      return;
    }

    try {
      await deleteAbsence(oneAbsence._id);
      toast.success("Absence deleted");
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

      toast.success("Cover saved");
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
      toast.success(response.message);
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
      toast.success("Cover removed");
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

  function getStaffName(staffId) {
    for (let oneStaff of staff) {
      if (oneStaff._id === staffId) {
        return oneStaff.name;
      }
    }

    return "";
  }

  function countLessons() {
    let count = 0;

    for (let oneAbsence of absences) {
      count = count + getTodayLessons(oneAbsence.staff._id).length;
    }

    return count;
  }

  function countCovered() {
    let count = 0;

    for (let oneAbsence of absences) {
      for (let oneSession of getTodayLessons(oneAbsence.staff._id)) {
        if (getCover(oneAbsence, oneSession)) {
          count = count + 1;
        }
      }
    }

    return count;
  }

  const presentStaff = staff.filter((oneStaff) => !isAbsent(oneStaff._id));

  const absentStaff = staff.filter((oneStaff) => isAbsent(oneStaff._id));

  return (
    <div className="page absence-list">
      <div className="page-header">
        <div className="absence-title">
          <h1>Absences</h1>
          <span className="date-chip">
            {todayName} - {today}
          </span>
        </div>

        <form className="absence-add" onSubmit={handleSubmit}>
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

          <button className="btn-main">+ Add Absence</button>
        </form>
      </div>

      <div className="summary-row">
        <p>
          <span>{absences.length}</span>absent
        </p>
        <p>
          <span>{countLessons()}</span>lessons
        </p>
        <p>
          <span>{countCovered()}</span>covered
        </p>
        <p className="need-cover">
          <span>{countLessons() - countCovered()}</span>need cover
        </p>
      </div>

      {error ? <p className="error">{error}</p> : null}

      {absences.length === 0 ? (
        <p className="muted">No absences today.</p>
      ) : null}

      {absences.map((oneAbsence) => (
        <div key={oneAbsence._id} className="absence-card">
          <div className="absence-head">
            <h2>
              {oneAbsence.staff.name}
              <span>
                - {getTodayLessons(oneAbsence.staff._id).length} lessons today
              </span>
            </h2>

            <button
              className="head-delete"
              onClick={() => handleDelete(oneAbsence)}
              title="Delete absence"
            >
              <TbTrash />
            </button>
          </div>

          {getTodayLessons(oneAbsence.staff._id).length === 0 ? (
            <p className="muted lesson-empty">No lessons today.</p>
          ) : null}

          {getTodayLessons(oneAbsence.staff._id).map((oneSession) => (
            <div key={oneSession._id} className="lesson-row">
              <div className="lesson-info">
                <b>
                  {oneSession.period.startTime}-{oneSession.period.endTime}
                </b>
                <span
                  className="subject-chip"
                  style={{ backgroundColor: oneSession.subject.color }}
                >
                  {oneSession.subject.name}
                </span>
                <span>
                  {oneSession.class.name} - {oneSession.room.name}
                </span>
                {getCover(oneAbsence, oneSession) ? (
                  <span className="badge covered">Covered</span>
                ) : (
                  <span className="badge needs">Needs cover</span>
                )}
              </div>

              {getCover(oneAbsence, oneSession) &&
              changingId !== oneSession._id ? (
                <div className="lesson-cover">
                  <span>
                    Covered by{" "}
                    <b>{getCover(oneAbsence, oneSession).substitute.name}</b>
                  </span>
                  <button
                    className="cover-icon"
                    onClick={() =>
                      handleChangeClick(
                        getCover(oneAbsence, oneSession),
                        oneSession,
                      )
                    }
                    title="Change"
                  >
                    <TbSwitchHorizontal />
                  </button>
                  <button
                    className="cover-icon"
                    onClick={() =>
                      handleSendEmail(getCover(oneAbsence, oneSession))
                    }
                    title="Send email"
                  >
                    <TbMail />
                  </button>
                  <button
                    className="cover-icon remove"
                    onClick={() =>
                      handleRemoveCover(getCover(oneAbsence, oneSession))
                    }
                    title="Remove"
                  >
                    <TbX />
                  </button>
                </div>
              ) : (
                <div className="lesson-cover">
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
                    className="btn-main"
                    onClick={() => handleSaveCover(oneAbsence, oneSession)}
                  >
                    Save
                  </button>
                  {getCover(oneAbsence, oneSession) ? (
                    <button
                      className="btn-text"
                      onClick={() => setChangingId(null)}
                    >
                      Cancel
                    </button>
                  ) : null}
                </div>
              )}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export default AbsenceList;
