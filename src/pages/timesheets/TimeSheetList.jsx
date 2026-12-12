import { useState, useEffect } from "react";
import { getAllTimeSheets } from "../../services/timeSheetService";

function TimeSheetList({ user }) {
  const [timeSheets, setTimeSheets] = useState([]);

  async function loadTimeSheets() {
    const response = await getAllTimeSheets();
    setTimeSheets(response);
  }

  useEffect(() => {
    loadTimeSheets();
  }, []);

  return (
    <div className="page timesheet-list">
      <h1>Time Sheets</h1>

      {timeSheets.length === 0 ? <p>No time sheets yet.</p> : null}

      {timeSheets.map((oneTimeSheet) => (
        <div key={oneTimeSheet._id}>
          <h2>{oneTimeSheet.name}</h2>
        </div>
      ))}
    </div>
  );
}

export default TimeSheetList;
