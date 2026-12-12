import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import { getTimeSheetById } from "../../services/timeSheetService";
import { getAllPeriods } from "../../services/periodService";

function PeriodList() {
  const [timeSheet, setTimeSheet] = useState(null);
  const [periods, setPeriods] = useState([]);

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

  return (
    <div className="page period-list">
      <h1>Periods</h1>

      {timeSheet ? (
        <>
          <h2>{timeSheet.name}</h2>

          <button onClick={() => navigate(`/timesheets/${timeSheetId}`)}>
            Back to Time Sheet
          </button>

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
