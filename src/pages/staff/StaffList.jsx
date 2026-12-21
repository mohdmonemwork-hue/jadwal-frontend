import { useState, useEffect } from "react";
import { getAllStaff, createStaff } from "../../services/staffService";
import { getAllSubjects } from "../../services/subjectService";
import { sendTimetableEmail } from "../../services/emailService";
import { Link } from "react-router";
function StaffList({ user }) {
  const [staff, setStaff] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subjects: [],
  });
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);

  async function loadStaff() {
    const response = await getAllStaff();
    setStaff(response);

    const allSubjects = await getAllSubjects();
    setSubjects(allSubjects);
  }

  useEffect(() => {
    loadStaff();
  }, []);

  function handleChange(event) {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  }

  function isSubjectChecked(subjectId) {
    for (let oneId of formData.subjects) {
      if (oneId === subjectId) {
        return true;
      }
    }

    return false;
  }

  function handleSubjectsChange(event) {
    const selectedSubjects = [];

    for (let oneId of formData.subjects) {
      if (oneId !== event.target.value) {
        selectedSubjects.push(oneId);
      }
    }

    if (event.target.checked) {
      selectedSubjects.push(event.target.value);
    }

    setFormData({ ...formData, subjects: selectedSubjects });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    try {
      await createStaff(formData);
      setFormData({
        name: "",
        email: "",
        subjects: [],
      });
      setError("");
      setShowForm(false);
      loadStaff();
    } catch (err) {
      setError(err.response.data.message);
    }
  }

  function handleCancel() {
    setFormData({
      name: "",
      email: "",
      subjects: [],
    });
    setError("");
    setShowForm(false);
  }

  async function handleSendAll() {
    if (!window.confirm(`Email timetables to all ${staff.length} teachers?`)) {
      return;
    }

    try {
      for (let oneStaff of staff) {
        await sendTimetableEmail(oneStaff._id);
      }

      window.alert(`Timetables sent to ${staff.length} teachers`);
    } catch (err) {
      setError(err.response.data.message);
    }
  }

  return (
    <div className="page staff-list">
      <h1>Staff</h1>
      <p className="error">{error}</p>

      {user && !showForm ? (
        <button onClick={() => setShowForm(true)}>+ Add Staff</button>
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

          <label htmlFor="email">Email:</label>
          <input
            type="email"
            value={formData.email}
            onChange={handleChange}
            name="email"
            id="email"
            required
          />

          <p>Subjects:</p>
          {subjects.map((oneSubject) => (
            <label key={oneSubject._id}>
              <input
                type="checkbox"
                value={oneSubject._id}
                checked={isSubjectChecked(oneSubject._id)}
                onChange={handleSubjectsChange}
              />
              {oneSubject.name}
            </label>
          ))}

          <button>Add Staff</button>
          <button type="button" onClick={handleCancel}>
            Cancel
          </button>
        </form>
      ) : null}

      {user ? (
        <button onClick={handleSendAll}>Email all timetables</button>
      ) : null}

      {staff.length === 0 ? <p>No staff yet.</p> : null}

      {staff.map((oneStaff) => (
        <div key={oneStaff._id}>
          <h2>
            {oneStaff.name} - {oneStaff.subjects.length} subjects
          </h2>
          <Link to={`/staff/${oneStaff._id}`}>Staff Details</Link>
        </div>
      ))}
    </div>
  );
}

export default StaffList;
