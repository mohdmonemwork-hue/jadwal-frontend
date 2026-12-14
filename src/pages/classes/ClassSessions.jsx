import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import { getClassById } from "../../services/classService";
import { getAllPeriods } from "../../services/periodService";
import { getAllSessions } from "../../services/sessionService";

function ClassSessions() {
  const [oneClass, setOneClass] = useState(null);
  const [periods, setPeriods] = useState([]);
  const [sessions, setSessions] = useState([]);

  const { classId } = useParams();
  const navigate = useNavigate();

  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"];

  async function loadTimetable() {
    const response = await getClassById(classId);
    setOneClass(response);

    const allPeriods = await getAllPeriods();
    const classPeriods = [];

    for (let onePeriod of allPeriods) {
      if (onePeriod.timeSheet === response.timeSheet._id) {
        classPeriods.push(onePeriod);
      }
    }

    setPeriods(classPeriods);

    const allSessions = await getAllSessions();
    const classSessions = [];

    for (let oneSession of allSessions) {
      if (oneSession.class._id === classId) {
        classSessions.push(oneSession);
      }
    }

    setSessions(classSessions);
  }

  useEffect(() => {
    loadTimetable();
  }, []);

  function showCell(day, periodId) {
    for (let oneSession of sessions) {
      if (oneSession.day === day && oneSession.period._id === periodId) {
        return (
          <>
            {oneSession.subject.name}
            <br />
            {oneSession.room.name}
            <br />
            {oneSession.staff.name}
            <br />
          </>
        );
      }
    }

    return null;
  }

  return (
    <div className="page class-sessions">
      <h1>Timetable</h1>

      {oneClass ? (
        <>
          <h2>
            {oneClass.name} - {oneClass.timeSheet.name}
          </h2>

          <button onClick={() => navigate(`/classes/${classId}`)}>
            Back to Class
          </button>

          {periods.length === 0 ? (
            <p>This time sheet has no periods yet.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Day</th>
                  {periods.map((onePeriod) => (
                    <th key={onePeriod._id}>
                      {onePeriod.kind === "Class"
                        ? `P${onePeriod.number}`
                        : onePeriod.name}
                      <br />
                      {onePeriod.startTime}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {days.map((day) => (
                  <tr key={day}>
                    <td>{day}</td>
                    {periods.map((onePeriod) => (
                      <td key={onePeriod._id}>
                        {showCell(day, onePeriod._id)}
                      </td>
                    ))}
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

export default ClassSessions;
