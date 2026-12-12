import { useState, useEffect } from "react";
import { useParams } from "react-router";
import { getSubjectById } from "../../services/subjectService";

function SubjectDetails({ user }) {
  const [subject, setSubject] = useState(null);

  const { subjectId } = useParams();

  async function loadSubject() {
    const response = await getSubjectById(subjectId);
    setSubject(response);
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
        </>
      ) : null}
    </div>
  );
}

export default SubjectDetails;
