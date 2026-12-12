import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import {
  getSubjectById,
  updateSubject,
  deleteSubject,
} from "../../services/subjectService";
import { getAllStaff } from "../../services/staffService";

function SubjectDetails({ user }) {
  const [subject, setSubject] = useState(null);

  const { subjectId } = useParams();
  const navigate = useNavigate();
  const [teachers, setTeachers] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    color: "#000000",
  });
  const [error, setError] = useState("");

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

  function handleEdit() {
    setFormData({
      name: subject.name,
      color: subject.color || "#000000",
    });
    setIsEditing(true);
  }

  function handleChange(event) {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    try {
      await updateSubject(subjectId, formData);
      setIsEditing(false);
      setError("");
      loadSubject();
    } catch (err) {
      setError(err.response.data.message);
    }
  }

  async function handleDelete() {
    if (!window.confirm(`Delete ${subject.name}?`)) {
      return;
    }

    try {
      await deleteSubject(subjectId);
      navigate("/subjects");
    } catch (err) {
      setError(err.response.data.message);
    }
  }

  return (
    <div className="page subject-details">
      <h1>Subject Details</h1>
      <p className="error">{error}</p>

      {subject ? (
        <>
          {isEditing ? (
            <form onSubmit={handleSubmit}>
              <label htmlFor="name">Name:</label>
              <input
                type="text"
                value={formData.name}
                onChange={handleChange}
                name="name"
                id="name"
                required
              />

              <label htmlFor="color">Color:</label>
              <input
                type="color"
                value={formData.color}
                onChange={handleChange}
                name="color"
                id="color"
              />

              <button>Save</button>
              <button type="button" onClick={() => setIsEditing(false)}>
                Cancel
              </button>
            </form>
          ) : (
            <>
              <h2>{subject.name}</h2>
              <p>
                <b>Color:</b> {subject.color}
              </p>

              {user ? (
                <>
                  <button onClick={handleEdit}>Edit</button>
                  <button onClick={handleDelete}>Delete</button>
                </>
              ) : null}
            </>
          )}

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
