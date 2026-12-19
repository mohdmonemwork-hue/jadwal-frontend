import { useState, useEffect } from "react";
import { useParams } from "react-router";
import { getStaffById } from "../../services/staffService";
import { getAllClasses } from "../../services/classService";
import { getAllPeriods } from "../../services/periodService";
import { getAllSessions } from "../../services/sessionService";
import Timetable from "../../components/Timetable";

function StaffDetails({ user }) {
  const [oneStaff, setOneStaff] = useState(null);
  const [homeroomClass, setHomeroomClass] = useState(null);
  const [periods, setPeriods] = useState([]);
  const [sessions, setSessions] = useState([]);
  const { staffId } = useParams();

  async function loadStaff() {
    const response = await getStaffById(staffId);
    setOneStaff(response);
    const allClasses = await getAllClasses();
    let staffHomeroom = null;

    for (let oneClass of allClasses) {
      if (
        oneClass.homeroomTeacher &&
        oneClass.homeroomTeacher._id === staffId
      ) {
        staffHomeroom = oneClass;
      }
    }

    setHomeroomClass(staffHomeroom);

    const allSessions = await getAllSessions();
    const staffSessions = [];

    for (let oneSession of allSessions) {
      if (oneSession.staff._id === staffId) {
        staffSessions.push(oneSession);
      }
    }

    setSessions(staffSessions);

    const allPeriods = await getAllPeriods();
    const staffPeriods = [];

    if (staffHomeroom) {
      for (let onePeriod of allPeriods) {
        if (
          onePeriod.timeSheet === staffHomeroom.timeSheet._id &&
          onePeriod.kind === "Homeroom"
        ) {
          staffPeriods.push(onePeriod);
        }
      }
    }

    for (let oneSession of staffSessions) {
      let alreadyAdded = false;

      for (let onePeriod of staffPeriods) {
        if (
          onePeriod.startTime === oneSession.period.startTime &&
          onePeriod.endTime === oneSession.period.endTime
        ) {
          alreadyAdded = true;
        }
      }

      if (!alreadyAdded) {
        staffPeriods.push({
          _id: oneSession.period._id,
          kind: "Class",
          startTime: oneSession.period.startTime,
          endTime: oneSession.period.endTime,
        });
      }
    }

    staffPeriods.sort((a, b) => (a.startTime < b.startTime ? -1 : 1));

    setPeriods(staffPeriods);
  }

  useEffect(() => {
    loadStaff();
  }, []);

  return (
    <div className="page staff-details">
      <h1>Staff Details</h1>

      {oneStaff ? (
        <>
          <h2>{oneStaff.name}</h2>
          <p>
            <b>Email:</b> {oneStaff.email}
          </p>
          <p>
            <b>Homeroom:</b>{" "}
            {homeroomClass ? homeroomClass.name : "Not a homeroom teacher"}
          </p>

          <h3>Subjects</h3>

          {oneStaff.subjects.length === 0 ? <p>No subjects yet.</p> : null}

          {oneStaff.subjects.map((oneSubject) => (
            <p key={oneSubject._id}>{oneSubject.name}</p>
          ))}

          <h3>Timetable</h3>

          {periods.length === 0 ? (
            <p>No lessons yet.</p>
          ) : (
            <Timetable
              periods={periods}
              sessions={sessions}
              homeroomName={homeroomClass ? homeroomClass.name : null}
              homeroomRoom={homeroomClass ? homeroomClass.homeRoom.name : null}
            />
          )}
        </>
      ) : null}
    </div>
  );
}

export default StaffDetails;
