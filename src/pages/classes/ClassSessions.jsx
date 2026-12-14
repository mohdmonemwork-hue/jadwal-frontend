import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import { getClassById } from "../../services/classService";
import { getAllPeriods } from "../../services/periodService";

function ClassSessions() {
  const [oneClass, setOneClass] = useState(null);
  const [periods, setPeriods] = useState([]);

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
  }

  useEffect(() => {
    loadTimetable();
  }, []);

  return (
    <div className="page class-sessions">
      <h1>Timetable</h1>

      {oneClass ? (
        <>
          <button onClick={() => navigate(`/classes/${classId}`)}>
            Back to Class
          </button>
          <h2>{oneClass.name}</h2>
          <h3>{oneClass.timeSheet.name}</h3>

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
                      <td key={onePeriod._id}></td>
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
