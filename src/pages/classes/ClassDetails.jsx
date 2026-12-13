import { useState, useEffect } from "react";
import { useParams } from "react-router";
import { getClassById } from "../../services/classService";

function ClassDetails() {
  const [oneClass, setOneClass] = useState(null);

  const { classId } = useParams();

  async function loadClass() {
    const response = await getClassById(classId);
    setOneClass(response);
  }

  useEffect(() => {
    loadClass();
  }, []);

  return (
    <div className="page class-details">
      <h1>Class Details</h1>

      {oneClass ? (
        <>
          <h2>{oneClass.name}</h2>
          <p>
            <b>Home Room:</b> {oneClass.homeRoom.name}
          </p>
          <p>
            <b>Homeroom Teacher:</b>{" "}
            {oneClass.homeroomTeacher ? oneClass.homeroomTeacher.name : "None"}
          </p>
          <p>
            <b>Time Sheet:</b> {oneClass.timeSheet.name}
          </p>
        </>
      ) : null}
    </div>
  );
}

export default ClassDetails;
