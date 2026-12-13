import { useState, useEffect } from "react";
import { getAllClasses } from "../../services/classService";

function ClassList() {
  const [classes, setClasses] = useState([]);

  async function loadClasses() {
    const response = await getAllClasses();
    setClasses(response);
  }

  useEffect(() => {
    loadClasses();
  }, []);

  return (
    <div className="page class-list">
      <h1>Classess</h1>

      {classes.length === 0 ? <p>No classes till now</p> : null}

      {classes.map((oneClass) => (
        <div key={oneClass._id}>
          <h2>{oneClass.name}</h2>
        </div>
      ))}
    </div>
  );
}

export default ClassList;
