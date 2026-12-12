import { useState, useEffect } from "react";
import { useParams } from "react-router";
import { getSubjectById } from "../../services/subjectService";
import { getAllStaff } from "../../services/staffService";
function SubjectDetails({ user }) {
  const [subject, setSubject] = useState(null);

  const { subjectId } = useParams();
  const [teachers, setTeachers] = useState([]);

  async function loadSubject() {
    const response = await getSubjectById(subjectId);
    setSubject(response);

    const allStaff = await getAllStaff();
    const subjectTeachers = [];

    for (let oneStaff of allStaff) {
      for (let oneSubject of oneStaff.subjects) {
        if (oneSubject._id === subjectId) {
          subjectTeachers.push(oneStaff);
        }
      }
    }

    setTeachers(subjectTeachers);
  }

  useEffect(() => {
    loadSubject();
  }, []);

  return (
    <div className="page subject-details">
      <h1>Subject Details</h1>

      {subject ? (
        <>
          <h2>{subject.name}</h2>
          <p>
            <b>Color:</b> {subject.color}
          </p>

          <h3>Teachers</h3>

          {teachers.length === 0 ? (
            <p>No teachers teach this subject yet.</p>
          ) : null}

          {teachers.map((oneTeacher) => (
            <p key={oneTeacher._id}>{oneTeacher.name}</p>
          ))}
        </>
      ) : null}
    </div>
  );
}

export default SubjectDetails;
