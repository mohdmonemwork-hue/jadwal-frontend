function Timetable({
  periods,
  sessions,
  homeroomName,
  homeroomRoom,
  handleEdit,
  handleDelete,
  covers,
}) {
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"];

  function showHeader(onePeriod) {
    if (onePeriod.kind === "Class" && !onePeriod.number) {
      return `${onePeriod.startTime}-${onePeriod.endTime}`;
    }

    return (
      <>
        {onePeriod.kind === "Class" ? `P${onePeriod.number}` : onePeriod.name}
        <br />
        {onePeriod.startTime}
      </>
    );
  }

  function getCover(sessionId) {
    for (let oneCover of covers) {
      if (oneCover.session._id === sessionId) {
        return oneCover;
      }
    }

    return null;
  }

  function showCell(day, onePeriod) {
    for (let oneSession of sessions) {
      if (
        oneSession.day === day &&
        oneSession.period.startTime === onePeriod.startTime &&
        oneSession.period.endTime === onePeriod.endTime
      ) {
        return (
          <>
            {oneSession.subject.name}
            <br />
            {oneSession.class.name}
            <br />
            {oneSession.room.name}
            <br />
            {getCover(oneSession._id)
              ? `${oneSession.staff.name} (absent) → ${getCover(oneSession._id).substitute.name}`
              : oneSession.staff.name}
            <br />
            {handleEdit ? (
              <>
                <button onClick={() => handleEdit(oneSession)}>Edit</button>
                <button onClick={() => handleDelete(oneSession)}>Delete</button>
              </>
            ) : null}
          </>
        );
      }
    }

    return null;
  }

  function showHomeroom() {
    if (!homeroomName) {
      return null;
    }

    return (
      <>
        {homeroomName}
        <br />
        {homeroomRoom}
      </>
    );
  }

  return (
    <table>
      <thead>
        <tr>
          <th>Day</th>
          {periods.map((onePeriod) => (
            <th key={onePeriod._id}>{showHeader(onePeriod)}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {days.map((day) => (
          <tr key={day}>
            <td>{day}</td>
            {periods.map((onePeriod) => (
              <td key={onePeriod._id}>
                {onePeriod.kind === "Homeroom"
                  ? showHomeroom()
                  : showCell(day, onePeriod)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default Timetable;
