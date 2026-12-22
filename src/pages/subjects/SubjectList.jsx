import "../../CSS/Subject.css";
import { useState, useEffect } from "react";
import { Link } from "react-router";
import toast from "react-hot-toast";
import { TbArrowRight } from "react-icons/tb";
import { getAllSubjects, createSubject } from "../../services/subjectService";
import { getAllStaff } from "../../services/staffService";
import { getAllSessions } from "../../services/sessionService";

function SubjectList({ user }) {
  const [subjects, setSubjects] = useState([]);
  const [staff, setStaff] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    color: "#000000",
  });
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);

  async function loadSubjects() {
    const response = await getAllSubjects();
    setSubjects(response);
    const allStaff = await getAllStaff();
    setStaff(allStaff);
    const allSessions = await getAllSessions();
    setSessions(allSessions);
  }

  useEffect(() => {
    loadSubjects();
  }, []);

  function handleChange(event) {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    try {
      await createSubject(formData);
      toast.success(`${formData.name} added`);
      setFormData({
        name: "",
        color: "#000000",
      });
      setError("");
      setShowForm(false);
      loadSubjects();
    } catch (err) {
      setError(err.response.data.message);
    }
  }

  function handleCancel() {
    setFormData({
      name: "",
      color: "#000000",
    });
    setError("");
    setShowForm(false);
  }

  function countTeachers(subjectId) {
    let count = 0;

    for (let oneStaff of staff) {
      for (let oneSubject of oneStaff.subjects) {
        if (oneSubject._id === subjectId) {
          count = count + 1;
        }
      }
    }

    return count;
  }

  function countLessons(subjectId) {
    let count = 0;

    for (let oneSession of sessions) {
      if (oneSession.subject._id === subjectId) {
        count = count + 1;
      }
    }

    return count;
  }

  return (
    <div className="page subject-list">
      <div className="page-header">
        <h1>Subjects</h1>

        {user && !showForm ? (
          <button className="btn-main" onClick={() => setShowForm(true)}>
            + Add Subject
          </button>
        ) : null}
      </div>

      {error ? <p className="error">{error}</p> : null}

      {user && showForm ? (
        <form className="form-card" onSubmit={handleSubmit}>
          <div className="form-row">
            <div>
              <label htmlFor="name">Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={handleChange}
                name="name"
                id="name"
                required
              />
            </div>

            <div>
              <label htmlFor="color">Color</label>
              <input
                type="color"
                value={formData.color}
                onChange={handleChange}
                name="color"
                id="color"
              />
            </div>
          </div>

          <button className="btn-main">Add Subject</button>
          <button type="button" className="btn-text" onClick={handleCancel}>
            Cancel
          </button>
        </form>
      ) : null}

      {subjects.length === 0 ? <p className="muted">No subjects yet.</p> : null}

      <div className="subject-grid">
        {subjects.map((oneSubject) => (
          <Link
            key={oneSubject._id}
            to={`/subjects/${oneSubject._id}`}
            className="subject-card"
          >
            <div
              className="subject-band"
              style={{ backgroundColor: oneSubject.color }}
            >
              {oneSubject.name}
              <TbArrowRight />
            </div>

            <p className="subject-info">
              {countTeachers(oneSubject._id)} teachers -{" "}
              {countLessons(oneSubject._id)} lessons a week
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default SubjectList;
