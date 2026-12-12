import { useState, useEffect } from "react";
import { useParams } from "react-router";
import { getStaffById } from "../../services/staffService";
import { getAllClasses } from "../../services/classService";
function StaffDetails({ user }) {
  const [oneStaff, setOneStaff] = useState(null);
  const [homeroomClass, setHomeroomClass] = useState(null);
  const { staffId } = useParams();

  async function loadStaff() {
    const response = await getStaffById(staffId);
    setOneStaff(response);
    const allClasses = await getAllClasses();

    for (let oneClass of allClasses) {
      if (
        oneClass.homeroomTeacher &&
        oneClass.homeroomTeacher._id === staffId
      ) {
        setHomeroomClass(oneClass);
      }
    }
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
        </>
      ) : null}
    </div>
  );
}

export default StaffDetails;
