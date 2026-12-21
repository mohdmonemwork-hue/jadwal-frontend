import "../../CSS/Staff.css";
import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { TbMail, TbSearch } from "react-icons/tb";
import { getAllStaff, createStaff } from "../../services/staffService";
import { getAllSubjects } from "../../services/subjectService";
import { sendTimetableEmail } from "../../services/emailService";
import { getAllClasses } from "../../services/classService";
import { Link } from "react-router";
function StaffList({ user }) {
  const [staff, setStaff] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [classes, setClasses] = useState([]);
  const [search, setSearch] = useState("");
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

    const allClasses = await getAllClasses();
    setClasses(allClasses);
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
      toast.success(`${formData.name} added`);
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

  function handleSearchChange(event) {
    setSearch(event.target.value);
  }

  function getHomeroomClass(staffId) {
    for (let oneClass of classes) {
      if (
        oneClass.homeroomTeacher &&
        oneClass.homeroomTeacher._id === staffId
      ) {
        return oneClass.name;
      }
    }

    return null;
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

  const shownStaff = staff.filter(
    (oneStaff) =>
      oneStaff.name.toLowerCase().includes(search.toLowerCase()) ||
      oneStaff.email.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="page staff-list">
      <div className="page-header">
        <h1>Staff</h1>

        <div className="header-buttons">
          <div className="search-box">
            <TbSearch />
            <input
              type="text"
              value={search}
              onChange={handleSearchChange}
              placeholder="Search staff"
            />
          </div>

          {user && !showForm ? (
            <button className="btn-main" onClick={() => setShowForm(true)}>
              + Add Staff
            </button>
          ) : null}

          {user ? (
            <button
              className="icon-btn"
              onClick={handleSendAll}
              title="Email all timetables"
            >
              <TbMail />
            </button>
          ) : null}
        </div>
      </div>

      <p className="error">{error}</p>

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
              <label htmlFor="email">Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={handleChange}
                name="email"
                id="email"
                required
              />
            </div>
          </div>

          <p className="form-label">Subjects</p>
          <div className="chips">
            {subjects.map((oneSubject) => (
              <label
                key={oneSubject._id}
                className="chip"
                style={
                  isSubjectChecked(oneSubject._id)
                    ? {
                        backgroundColor: oneSubject.color,
                        borderColor: oneSubject.color,
                        color: "#ffffff",
                      }
                    : null
                }
              >
                <input
                  type="checkbox"
                  value={oneSubject._id}
                  checked={isSubjectChecked(oneSubject._id)}
                  onChange={handleSubjectsChange}
                />
                {oneSubject.name}
              </label>
            ))}
          </div>
          <p className="chip-count">
            {formData.subjects.length} subjects selected
          </p>

          <button className="btn-main">Add Staff</button>
          <button type="button" className="btn-text" onClick={handleCancel}>
            Cancel
          </button>
        </form>
      ) : null}

      {staff.length === 0 ? <p>No staff yet.</p> : null}

      {staff.length > 0 && shownStaff.length === 0 ? (
        <p>No staff match your search.</p>
      ) : null}

      {shownStaff.length > 0 ? (
        <table className="staff-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Homeroom</th>
              <th>Subjects</th>
              <th>Email</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {shownStaff.map((oneStaff) => (
              <tr key={oneStaff._id}>
                <td>{oneStaff.name}</td>
                <td>{getHomeroomClass(oneStaff._id)}</td>
                <td>
                  {oneStaff.subjects.map((oneSubject) => (
                    <span
                      key={oneSubject._id}
                      className="subject-chip"
                      style={{ backgroundColor: oneSubject.color }}
                    >
                      {oneSubject.name}
                    </span>
                  ))}
                </td>
                <td className="muted">{oneStaff.email}</td>
                <td className="details-link">
                  <Link to={`/staff/${oneStaff._id}`}>Details →</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
    </div>
  );
}

export default StaffList;
