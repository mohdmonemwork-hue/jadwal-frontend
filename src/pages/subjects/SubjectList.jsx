import { useState, useEffect } from "react";
import { Link } from "react-router";
import { getAllSubjects, createSubject } from "../../services/subjectService";

function SubjectList({ user }) {
  const [subjects, setSubjects] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    color: "#000000",
  });
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);

  async function loadSubjects() {
    const response = await getAllSubjects();
    setSubjects(response);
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

  return (
    <div className="page subject-list">
      <h1>Subjects</h1>
      <p className="error">{error}</p>

      {user && !showForm ? (
        <button onClick={() => setShowForm(true)}>+ Add Subject</button>
      ) : null}

      {user && showForm ? (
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

          <button>Add Subject</button>
          <button type="button" onClick={handleCancel}>
            Cancel
          </button>
        </form>
      ) : null}

      {subjects.length === 0 ? <p>No subjects yet.</p> : null}

      {subjects.map((oneSubject) => (
        <div key={oneSubject._id}>
          <h2>{oneSubject.name}</h2>
          <Link to={`/subjects/${oneSubject._id}`}>Subject Details</Link>
        </div>
      ))}
    </div>
  );
}

export default SubjectList;
