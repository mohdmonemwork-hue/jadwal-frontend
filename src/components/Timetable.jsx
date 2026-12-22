import "../CSS/Timetable.css";
import { TbEdit, TbTrash } from "react-icons/tb";

function Timetable({
  periods,
  sessions,
  homeroomName,
  homeroomRoom,
  handleEdit,
  handleDelete,
  editingId,
  covers,
}) {
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"];

  const now = new Date();
  const today = now.toLocaleDateString("en-US", { weekday: "long" });
  const time = now.toTimeString().slice(0, 5);

  function getCellSession(day, onePeriod) {
    for (let oneSession of sessions) {
      if (
        oneSession.day === day &&
        oneSession.period.startTime === onePeriod.startTime &&
        oneSession.period.endTime === onePeriod.endTime
      ) {
        return oneSession;
      }
    }

    return null;
  }

  function getCover(sessionId) {
    for (let oneCover of covers) {
      if (oneCover.session._id === sessionId) {
        return oneCover;
      }
    }

    return null;
  }

  function isNow(onePeriod) {
    return onePeriod.startTime <= time && onePeriod.endTime > time;
  }

  return (
    <div className="timetable-wrap">
      <table className="timetable">
        <thead>
          <tr>
            <th>Day</th>
            {periods.map((onePeriod) => (
              <th
                key={onePeriod._id}
                className={isNow(onePeriod) ? "now" : null}
              >
                {onePeriod.kind === "Class" && !onePeriod.number ? (
                  <span className="period-time">
                    {onePeriod.startTime}-{onePeriod.endTime}
                  </span>
                ) : (
                  <>
                    <span className="period-name">
                      {onePeriod.kind === "Class"
                        ? `P${onePeriod.number}`
                        : onePeriod.name}
                    </span>
                    <span className="period-time">{onePeriod.startTime}</span>
                  </>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {days.map((day) => (
            <tr key={day} className={day === today ? "today" : null}>
              <td className="day-cell">{day}</td>
              {periods.map((onePeriod) =>
                onePeriod.kind === "Homeroom" ? (
                  <td key={onePeriod._id} className="homeroom-cell">
                    {homeroomName ? (
                      <>
                        {homeroomName}
                        <br />
                        <span className="cell-muted">{homeroomRoom}</span>
                      </>
                    ) : null}
                  </td>
                ) : getCellSession(day, onePeriod) ? (
                  <td
                    key={onePeriod._id}
                    className={
                      getCellSession(day, onePeriod)._id === editingId
                        ? "lesson-cell editing"
                        : "lesson-cell"
                    }
                    style={{
                      borderLeft: `4px solid ${getCellSession(day, onePeriod).subject.color}`,
                      outline:
                        day === today && isNow(onePeriod)
                          ? "2px solid #a8873a"
                          : null,
                    }}
                  >
                    <span className="cell-subject">
                      {getCellSession(day, onePeriod).subject.name}
                    </span>
                    <br />
                    <span className="cell-muted">
                      {getCellSession(day, onePeriod).class.name} -{" "}
                      {getCellSession(day, onePeriod).room.name}
                    </span>
                    <br />
                    <span className="cell-muted">
                      {getCellSession(day, onePeriod).staff.name}
                    </span>
                    {getCover(getCellSession(day, onePeriod)._id) ? (
                      <>
                        <br />
                        <span className="cover-badge">
                          Cover -{" "}
                          {
                            getCover(getCellSession(day, onePeriod)._id)
                              .substitute.name
                          }
                        </span>
                      </>
                    ) : null}
                    {handleEdit ? (
                      <div className="cell-buttons">
                        <button
                          className="cell-edit"
                          onClick={() =>
                            handleEdit(getCellSession(day, onePeriod))
                          }
                          title="Edit"
                        >
                          <TbEdit />
                        </button>
                        <button
                          className="cell-delete"
                          onClick={() =>
                            handleDelete(getCellSession(day, onePeriod))
                          }
                          title="Delete"
                        >
                          <TbTrash />
                        </button>
                      </div>
                    ) : null}
                  </td>
                ) : (
                  <td key={onePeriod._id}></td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Timetable;
