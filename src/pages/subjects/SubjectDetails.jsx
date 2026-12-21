import "../../CSS/Subject.css";
import { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router";
import toast from "react-hot-toast";
import { TbEdit } from "react-icons/tb";
import {
  getSubjectById,
  updateSubject,
  deleteSubject,
} from "../../services/subjectService";
import { getAllStaff } from "../../services/staffService";
import { getAllSessions } from "../../services/sessionService";

function SubjectDetails({ user }) {
  const [subject, setSubject] = useState(null);

  const { subjectId } = useParams();
  const navigate = useNavigate();
  const [teachers, setTeachers] = useState([]);
  const [sessions, setSessions] = useState([]);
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

    const allSessions = await getAllSessions();
    const subjectSessions = [];

    for (let oneSession of allSessions) {
      if (oneSession.subject._id === subjectId) {
        subjectSessions.push(oneSession);
      }
    }

    setSessions(subjectSessions);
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
      toast.success(`${formData.name} saved`);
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

  function getClassNames(staffId) {
    const classNames = [];

    for (let oneSession of sessions) {
      if (staffId === null || oneSession.staff._id === staffId) {
        let alreadyAdded = false;

        for (let oneName of classNames) {
          if (oneName === oneSession.class.name) {
            alreadyAdded = true;
          }
        }

        if (!alreadyAdded) {
          classNames.push(oneSession.class.name);
        }
      }
    }

    return classNames;
  }

  return (
    <div className="page subject-details">
      {subject ? (
        <>
          <div
            className="profile-banner subject-banner"
            style={{ backgroundColor: subject.color }}
          >
            <Link to="/subjects" className="back-link">
              ← Subjects
            </Link>

            <div className="banner-row">
              <div>
                <h2 className="banner-name">{subject.name}</h2>
                <p className="banner-info">
                  {teachers.length} teachers · {sessions.length} lessons a week
                  · {getClassNames(null).length} classes
                </p>
              </div>

              {user ? (
                <div className="banner-buttons">
                  <button className="banner-edit" onClick={handleEdit}>
                    <TbEdit /> Edit
                  </button>
                  <button className="banner-delete" onClick={handleDelete}>
                    Delete
                  </button>
                </div>
              ) : null}
            </div>
          </div>

          {error ? <p className="error">{error}</p> : null}

          {isEditing ? (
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

              <button className="btn-main">Save</button>
              <button
                type="button"
                className="btn-text"
                onClick={() => setIsEditing(false)}
              >
                Cancel
              </button>
            </form>
          ) : null}

          <h3 className="section-title">TEACHERS</h3>

          {teachers.length === 0 ? (
            <p className="muted">No teachers teach this subject yet.</p>
          ) : (
            <table
              className="subject-table"
              style={{ borderColor: `${subject.color}55` }}
            >
              <thead>
                <tr>
                  <th style={{ backgroundColor: subject.color }}>Teacher</th>
                  <th style={{ backgroundColor: subject.color }}>Classes</th>
                </tr>
              </thead>
              <tbody>
                {teachers.map((oneTeacher, index) => (
                  <tr
                    key={oneTeacher._id}
                    style={
                      index % 2 === 1
                        ? { backgroundColor: `${subject.color}0d` }
                        : null
                    }
                  >
                    <td>{oneTeacher.name}</td>
                    <td
                      className="teacher-classes"
                      style={{ color: subject.color }}
                    >
                      {getClassNames(oneTeacher._id).length === 0
                        ? "—"
                        : getClassNames(oneTeacher._id).join(" · ")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      ) : null}
    </div>
  );
}

export default SubjectDetails;
