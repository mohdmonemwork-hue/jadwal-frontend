import { useState, useEffect } from "react";
import { getAllSubjects } from "../../services/subjectService";

function SubjectList({ user }) {
  const [subjects, setSubjects] = useState([]);

  async function loadSubjects() {
    const response = await getAllSubjects();
    setSubjects(response);
  }

  useEffect(() => {
    loadSubjects();
  }, []);

  return (
    <div className="page subject-list">
      <h1>Subjects</h1>

      {subjects.length === 0 ? <p>No subjects yet.</p> : null}

      {subjects.map((oneSubject) => (
        <div key={oneSubject._id}>
          <h2>{oneSubject.name}</h2>
          <p>Color: {oneSubject.color}</p>
        </div>
      ))}
    </div>
  );
}

export default SubjectList;
