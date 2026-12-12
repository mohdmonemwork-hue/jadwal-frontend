import { useState, useEffect } from "react";
import { getAllStaff } from "../../services/staffService";

function StaffList({ user }) {
  const [staff, setStaff] = useState([]);

  async function loadStaff() {
    const response = await getAllStaff();
    setStaff(response);
  }

  useEffect(() => {
    loadStaff();
  }, []);

  return (
    <div className="page staff-list">
      <h1>Staff</h1>

      {staff.length === 0 ? <p>No staff yet.</p> : null}

      {staff.map((oneStaff) => (
        <div key={oneStaff._id}>
          <h2>
            {oneStaff.name} - {oneStaff.subjects.length} subjects
          </h2>
        </div>
      ))}
    </div>
  );
}

export default StaffList;
