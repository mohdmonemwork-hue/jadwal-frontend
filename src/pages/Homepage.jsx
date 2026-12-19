import "../CSS/Map.css";
import { useState, useEffect, useRef } from "react";
import {
  getAllRooms,
  createRoom,
  updateRoom,
  deleteRoom,
} from "../services/roomService";
import {
  getAllFloors,
  createFloor,
  updateFloor,
  deleteFloor,
} from "../services/floorService";
import { getSettings } from "../services/settingService";
import { getAllSessions } from "../services/sessionService";
import { getAllDuties } from "../services/dutyService";
import { getAllCovers } from "../services/coverService";

const SNAP_DISTANCE = 20;
const MARKER_INSET = 80;

function getLShapePoints(room) {
  const x = room.x;
  const y = room.y;
  const w = room.width;
  const h = room.height;
  const v = room.verticalArm;
  const t = room.horizontalArm;

  if (room.rotation === 90) {
    return `${x},${y} ${x + w},${y} ${x + w},${y + t} ${x + v},${y + t} ${x + v},${y + h} ${x},${y + h}`;
  }
  if (room.rotation === 180) {
    return `${x},${y} ${x + w},${y} ${x + w},${y + h} ${x + w - v},${y + h} ${x + w - v},${y + t} ${x},${y + t}`;
  }
  if (room.rotation === 270) {
    return `${x + w - v},${y} ${x + w},${y} ${x + w},${y + h} ${x},${y + h} ${x},${y + h - t} ${x + w - v},${y + h - t}`;
  }
  return `${x},${y} ${x + v},${y} ${x + v},${y + h - t} ${x + w},${y + h - t} ${x + w},${y + h} ${x},${y + h}`;
}

function getNamePosition(room) {
  if (room.type !== "lshape") {
    return { x: room.x + room.width / 2, y: room.y + room.height / 2 };
  }

  const leftSide = room.x + room.verticalArm / 2;
  const rightSide = room.x + room.width - room.verticalArm / 2;
  const topSide = room.y + room.horizontalArm / 2;
  const bottomSide = room.y + room.height - room.horizontalArm / 2;

  if (room.rotation === 90) return { x: leftSide, y: topSide };
  if (room.rotation === 180) return { x: rightSide, y: topSide };
  if (room.rotation === 270) return { x: rightSide, y: bottomSide };
  return { x: leftSide, y: bottomSide };
}

function getMarkerPosition(room) {
  if (room.type === "circle") {
    const radius = room.width / 2;
    const distance = (radius - MARKER_INSET) * 0.7071;
    return {
      x: room.x + radius + distance,
      y: room.y + radius - distance,
    };
  }

  if (room.type === "lshape" && room.rotation === 0) {
    return {
      x: room.x + room.verticalArm - MARKER_INSET,
      y: room.y + MARKER_INSET,
    };
  }

  return {
    x: room.x + room.width - MARKER_INSET,
    y: room.y + MARKER_INSET,
  };
}

const SHAPES = [
  { type: "rectangle", label: "Rectangle" },
  { type: "square", label: "Square" },
  { type: "circle", label: "Circle" },
  { type: "lshape", label: "L-shape" },
];

function ShapeIcon({ type }) {
  return (
    <svg viewBox="0 0 40 40" width="40" height="40">
      {type === "rectangle" ? (
        <rect x="4" y="10" width="32" height="20" />
      ) : type === "square" ? (
        <rect x="8" y="8" width="24" height="24" />
      ) : type === "circle" ? (
        <circle cx="20" cy="20" r="14" />
      ) : (
        <polygon points="6,4 16,4 16,26 34,26 34,36 6,36" />
      )}
    </svg>
  );
}

function sortByOrder(floorList) {
  return [...floorList].sort((a, b) => Number(a.order) - Number(b.order));
}

function Homepage({ user }) {
  const svgRef = useRef(null);

  const [savedRooms, setSavedRooms] = useState([]);
  const [draftRooms, setDraftRooms] = useState([]);
  const [savedFloors, setSavedFloors] = useState([]);
  const [draftFloors, setDraftFloors] = useState([]);
  const [currentFloorId, setCurrentFloorId] = useState(null);
  const [buildingWidth, setBuildingWidth] = useState(6000);
  const [buildingHeight, setBuildingHeight] = useState(4000);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [dragOffset, setDragOffset] = useState(null);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    type: "rectangle",
    width: "",
    height: "",
    verticalArm: "",
    horizontalArm: "",
  });
  const [editData, setEditData] = useState({
    name: "",
    width: "",
    height: "",
    verticalArm: "",
    horizontalArm: "",
  });
  const [floorFormData, setFloorFormData] = useState({ name: "", order: "" });
  const [editingFloorId, setEditingFloorId] = useState(null);
  const [showFloorForm, setShowFloorForm] = useState(false);
  const [showRoomForm, setShowRoomForm] = useState(false);
  const [sessions, setSessions] = useState([]);
  const [duties, setDuties] = useState([]);
  const [covers, setCovers] = useState([]);
  const [hoveredRoom, setHoveredRoom] = useState(null);

  const rooms = isEditing ? draftRooms : savedRooms;
  const selectedRoom = draftRooms.find((room) => room._id === selectedId);

  const floors = sortByOrder(isEditing ? draftFloors : savedFloors);
  const currentFloor =
    floors.find((floor) => floor._id === currentFloorId) || floors[0];
  const floorRooms = currentFloor
    ? rooms.filter((room) => room.floor === currentFloor._id)
    : [];

  async function loadRooms() {
    const response = await getAllRooms();
    setSavedRooms(response);
  }

  async function loadFloors() {
    const response = await getAllFloors();
    setSavedFloors(response);
  }

  async function loadSettings() {
    const response = await getSettings();
    setBuildingWidth(response.buildingWidth);
    setBuildingHeight(response.buildingHeight);
  }

  async function loadSessions() {
    const allSessions = await getAllSessions();
    const now = new Date();
    const today = now.toLocaleDateString("en-US", { weekday: "long" });
    const time = now.toTimeString().slice(0, 5);

    const activeSessions = allSessions.filter(
      (oneSession) =>
        oneSession.day === today &&
        oneSession.period.startTime <= time &&
        oneSession.period.endTime > time,
    );
    setSessions(activeSessions);

    const allCovers = await getAllCovers();
    const todayCovers = [];

    for (let oneCover of allCovers) {
      if (oneCover.absence.date === now.toLocaleDateString("en-CA")) {
        todayCovers.push(oneCover);
      }
    }

    setCovers(todayCovers);
  }

  async function loadDuties() {
    const allDuties = await getAllDuties();
    const now = new Date();
    const today = now.toLocaleDateString("en-US", { weekday: "long" });
    const time = now.toTimeString().slice(0, 5);

    const activeDuties = allDuties.filter(
      (oneDuty) =>
        oneDuty.day === today &&
        oneDuty.period.startTime <= time &&
        oneDuty.period.endTime > time,
    );
    setDuties(activeDuties);
  }

  useEffect(() => {
    loadRooms();
    loadFloors();
    loadSettings();
    loadSessions();
    loadDuties();

    const timer = setInterval(loadSessions, 60000);
    const dutyTimer = setInterval(loadDuties, 60000);

    return () => {
      clearInterval(timer);
      clearInterval(dutyTimer);
    };
  }, []);

  function getRoomSession(roomId) {
    for (let oneSession of sessions) {
      if (oneSession.room && oneSession.room._id === roomId) {
        return oneSession;
      }
    }

    return null;
  }

  function getRoomDuty(roomId) {
    for (let oneDuty of duties) {
      if (oneDuty.room && oneDuty.room._id === roomId) {
        return oneDuty;
      }
    }

    return null;
  }

  function getCover(sessionId) {
    for (let oneCover of covers) {
      if (oneCover.session._id === sessionId) {
        return oneCover;
      }
    }

    return null;
  }

  function getTeacherNames(oneDuty) {
    let names = "";

    for (let oneStaff of oneDuty.staff) {
      if (names !== "") {
        names = names + ", ";
      }

      names = names + oneStaff.name;
    }

    return names;
  }

  const hoveredSession = hoveredRoom ? getRoomSession(hoveredRoom._id) : null;
  const hoveredDuty = hoveredRoom ? getRoomDuty(hoveredRoom._id) : null;

  function getMousePosition(event) {
    const svg = svgRef.current;
    const point = new DOMPoint(event.clientX, event.clientY);
    const svgPoint = point.matrixTransform(svg.getScreenCTM().inverse());
    return { x: svgPoint.x, y: svgPoint.y };
  }

  function handleEdit() {
    setDraftRooms(savedRooms);
    setDraftFloors(savedFloors);
    setIsEditing(true);
    setError("");
  }

  async function handleSave() {
    try {
      for (const savedRoom of savedRooms) {
        const stillThere = draftRooms.find(
          (room) => room._id === savedRoom._id,
        );

        if (!stillThere) {
          await deleteRoom(savedRoom._id);
        }
      }

      for (const savedFloor of savedFloors) {
        const stillThere = draftFloors.find(
          (floor) => floor._id === savedFloor._id,
        );

        if (!stillThere) {
          await deleteFloor(savedFloor._id);
        }
      }

      let roomsToSave = draftRooms;
      let floorToShow = currentFloorId;

      for (const oneFloor of draftFloors) {
        if (oneFloor.isNew) {
          const createdFloor = await createFloor({
            name: oneFloor.name,
            order: Number(oneFloor.order),
          });

          roomsToSave = roomsToSave.map((oneRoom) =>
            oneRoom.floor === oneFloor._id
              ? { ...oneRoom, floor: createdFloor._id }
              : oneRoom,
          );

          if (floorToShow === oneFloor._id) {
            floorToShow = createdFloor._id;
          }
        } else {
          const savedFloor = savedFloors.find(
            (floor) => floor._id === oneFloor._id,
          );

          const floorChanged =
            oneFloor.name !== savedFloor.name ||
            Number(oneFloor.order) !== savedFloor.order;

          if (floorChanged) {
            await updateFloor(oneFloor._id, {
              name: oneFloor.name,
              order: Number(oneFloor.order),
            });
          }
        }
      }

      for (const oneRoom of roomsToSave) {
        if (oneRoom.isNew) {
          await createRoom({
            name: oneRoom.name,
            floor: oneRoom.floor,
            type: oneRoom.type,
            x: oneRoom.x,
            y: oneRoom.y,
            width: oneRoom.width,
            height: oneRoom.height,
            rotation: oneRoom.rotation,
            verticalArm: oneRoom.verticalArm,
            horizontalArm: oneRoom.horizontalArm,
          });
        } else {
          const savedRoom = savedRooms.find((room) => room._id === oneRoom._id);

          const hasChanged =
            oneRoom.name !== savedRoom.name ||
            oneRoom.x !== savedRoom.x ||
            oneRoom.y !== savedRoom.y ||
            oneRoom.width !== savedRoom.width ||
            oneRoom.height !== savedRoom.height ||
            oneRoom.rotation !== savedRoom.rotation ||
            oneRoom.verticalArm !== savedRoom.verticalArm ||
            oneRoom.horizontalArm !== savedRoom.horizontalArm;

          if (hasChanged) {
            await updateRoom(oneRoom._id, oneRoom);
          }
        }
      }

      await loadRooms();
      await loadFloors();
      setCurrentFloorId(floorToShow);
      setIsEditing(false);
      setSelectedId(null);
      setError("");
    } catch (err) {
      setError(err.response.data.error);
    }
  }

  function handleCancel() {
    handleCancelFloorEdit();
    setShowRoomForm(false);
    setIsEditing(false);
    setSelectedId(null);
    setError("");
  }

  function handleDone() {
    setSelectedId(null);
  }

  function handleChange(event) {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  }

  function handleAddShape(event) {
    event.preventDefault();

    const hasHeight =
      formData.type === "rectangle" || formData.type === "lshape";

    const width = Number(formData.width);
    const height = hasHeight ? Number(formData.height) : width;

    const newRoom = {
      _id: "new-" + Date.now(),
      isNew: true,
      name: formData.name,
      type: formData.type,
      floor: currentFloor._id,
      x: buildingWidth / 2 - width / 2,
      y: buildingHeight / 2 - height / 2,
      width: width,
      height: height,
      rotation: 0,
    };

    if (formData.type === "lshape") {
      const verticalArm = Number(formData.verticalArm);
      const horizontalArm = Number(formData.horizontalArm);

      if (verticalArm >= width || horizontalArm >= height) {
        setError("Each arm must be thinner than the total width/height.");
        return;
      }

      newRoom.verticalArm = verticalArm;
      newRoom.horizontalArm = horizontalArm;
    }

    setDraftRooms([...draftRooms, newRoom]);
    setFormData({
      ...formData,
      name: "",
      width: "",
      height: "",
      verticalArm: "",
      horizontalArm: "",
    });
    setShowRoomForm(false);
    setError("");
  }

  function handleEditChange(event) {
    setEditData({ ...editData, [event.target.name]: event.target.value });
  }

  function handleApply(event) {
    event.preventDefault();

    const hasHeight =
      selectedRoom.type === "rectangle" || selectedRoom.type === "lshape";

    const width = Number(editData.width);
    const height = hasHeight ? Number(editData.height) : width;

    const changes = { name: editData.name, width: width, height: height };

    if (selectedRoom.type === "lshape") {
      const verticalArm = Number(editData.verticalArm);
      const horizontalArm = Number(editData.horizontalArm);

      if (verticalArm >= width || horizontalArm >= height) {
        setError("Each arm must be thinner than the total width/height.");
        return;
      }

      changes.verticalArm = verticalArm;
      changes.horizontalArm = horizontalArm;
    }

    setDraftRooms(
      draftRooms.map((oneRoom) =>
        oneRoom._id === selectedId ? { ...oneRoom, ...changes } : oneRoom,
      ),
    );
    setError("");
  }

  function handleDelete() {
    if (!window.confirm(`Delete ${selectedRoom.name}?`)) return;

    setDraftRooms(draftRooms.filter((oneRoom) => oneRoom._id !== selectedId));
    setSelectedId(null);
  }

  function handleRotate() {
    const newWidth = selectedRoom.height;
    const newHeight = selectedRoom.width;

    const centreX = selectedRoom.x + selectedRoom.width / 2;
    const centreY = selectedRoom.y + selectedRoom.height / 2;

    const newX = centreX - newWidth / 2;
    const newY = centreY - newHeight / 2;

    if (
      newX < 0 ||
      newY < 0 ||
      newX + newWidth > buildingWidth ||
      newY + newHeight > buildingHeight
    ) {
      setError(
        "Not enough space to rotate. Move the room away from the edge first.",
      );
      return;
    }

    const newRotation = (selectedRoom.rotation + 90) % 360;

    setDraftRooms(
      draftRooms.map((oneRoom) =>
        oneRoom._id === selectedId
          ? {
              ...oneRoom,
              x: newX,
              y: newY,
              width: newWidth,
              height: newHeight,
              rotation: newRotation,
              verticalArm: oneRoom.horizontalArm,
              horizontalArm: oneRoom.verticalArm,
            }
          : oneRoom,
      ),
    );
    setEditData({
      ...editData,
      width: newWidth,
      height: newHeight,
      verticalArm: selectedRoom.horizontalArm,
      horizontalArm: selectedRoom.verticalArm,
    });
    setError("");
  }

  function handleFloorClick(floorId) {
    setCurrentFloorId(floorId);
    setSelectedId(null);
    setDragOffset(null);
  }

  function handleFloorFormChange(event) {
    setFloorFormData({
      ...floorFormData,
      [event.target.name]: event.target.value,
    });
  }

  function handleFloorSubmit(event) {
    event.preventDefault();

    if (editingFloorId !== null) {
      setDraftFloors(
        draftFloors.map((oneFloor) =>
          oneFloor._id === editingFloorId
            ? {
                ...oneFloor,
                name: floorFormData.name,
                order: Number(floorFormData.order),
              }
            : oneFloor,
        ),
      );
    } else {
      const newFloor = {
        _id: "new-" + Date.now(),
        isNew: true,
        name: floorFormData.name,
        order: Number(floorFormData.order),
      };

      setDraftFloors([...draftFloors, newFloor]);
      setCurrentFloorId(newFloor._id);
    }

    setEditingFloorId(null);
    setFloorFormData({ name: "", order: "" });
    setShowFloorForm(false);
  }

  function handleAddFloorClick() {
    setEditingFloorId(null);
    setFloorFormData({ name: "", order: "" });
    setShowFloorForm(true);
  }

  function handleEditFloorClick(oneFloor) {
    setEditingFloorId(oneFloor._id);
    setFloorFormData({ name: oneFloor.name, order: oneFloor.order });
    setShowFloorForm(true);
  }

  function handleCancelFloorEdit() {
    setEditingFloorId(null);
    setFloorFormData({ name: "", order: "" });
    setShowFloorForm(false);
  }

  function handleAddRoomClick() {
    setShowRoomForm(true);
  }

  function handleCancelAddRoom() {
    setShowRoomForm(false);
    setFormData({
      ...formData,
      name: "",
      width: "",
      height: "",
      verticalArm: "",
      horizontalArm: "",
    });
  }

  function handleShapeClick(shapeType) {
    setFormData({ ...formData, type: shapeType });
  }

  function handleDeleteRoomClick(oneRoom) {
    if (!window.confirm(`Delete ${oneRoom.name}?`)) return;

    setDraftRooms(draftRooms.filter((room) => room._id !== oneRoom._id));
  }

  function handleDeleteFloor(oneFloor) {
    if (!window.confirm(`Delete ${oneFloor.name} and all its rooms?`)) return;

    setDraftFloors(draftFloors.filter((floor) => floor._id !== oneFloor._id));
    setDraftRooms(draftRooms.filter((room) => room.floor !== oneFloor._id));
    setSelectedId(null);
    handleCancelFloorEdit();
  }

  function handleRoomClick(oneRoom) {
    if (!isEditing) return;
    if (selectedId !== null) return;
    setSelectedId(oneRoom._id);
    setEditData({
      name: oneRoom.name,
      width: oneRoom.width,
      height: oneRoom.height,
      verticalArm: oneRoom.verticalArm,
      horizontalArm: oneRoom.horizontalArm,
    });
  }

  function handlePointerDown(event, oneRoom) {
    if (oneRoom._id !== selectedId) return;
    const mouse = getMousePosition(event);
    setDragOffset({ x: mouse.x - oneRoom.x, y: mouse.y - oneRoom.y });
  }

  function handlePointerMove(event) {
    if (dragOffset === null) return;
    const mouse = getMousePosition(event);
    let newX = mouse.x - dragOffset.x;
    let newY = mouse.y - dragOffset.y;

    const width = selectedRoom.width;
    const height = selectedRoom.height;

    const canSnap =
      selectedRoom.type !== "circle" && selectedRoom.type !== "lshape";

    if (canSnap) {
      for (const otherRoom of draftRooms) {
        if (otherRoom._id === selectedId) continue;
        if (otherRoom.floor !== selectedRoom.floor) continue;
        if (otherRoom.type === "circle") continue;
        if (otherRoom.type === "lshape") continue;

        const otherLeft = otherRoom.x;
        const otherRight = otherRoom.x + otherRoom.width;
        const otherTop = otherRoom.y;
        const otherBottom = otherRoom.y + otherRoom.height;

        const besideLeftOrRight =
          newY < otherBottom && newY + height > otherTop;
        const besideAboveOrBelow =
          newX < otherRight && newX + width > otherLeft;

        if (besideLeftOrRight) {
          if (Math.abs(newX - otherRight) <= SNAP_DISTANCE) {
            newX = otherRight;
          }
          if (Math.abs(newX + width - otherLeft) <= SNAP_DISTANCE) {
            newX = otherLeft - width;
          }
        }

        if (besideAboveOrBelow) {
          if (Math.abs(newY - otherBottom) <= SNAP_DISTANCE) {
            newY = otherBottom;
          }
          if (Math.abs(newY + height - otherTop) <= SNAP_DISTANCE) {
            newY = otherTop - height;
          }
        }
      }
    }

    newX = Math.max(0, Math.min(newX, buildingWidth - width));
    newY = Math.max(0, Math.min(newY, buildingHeight - height));

    setDraftRooms(
      draftRooms.map((oneRoom) =>
        oneRoom._id === selectedId ? { ...oneRoom, x: newX, y: newY } : oneRoom,
      ),
    );
  }

  function handlePointerUp() {
    setDragOffset(null);
  }

  return (
    <div className="page map-page">
      <div className="map-header">
        <h1>Map</h1>

        <div className="floor-tabs">
          {floors.map((oneFloor) => (
            <button
              key={oneFloor._id}
              className={
                currentFloor && oneFloor._id === currentFloor._id
                  ? "floor-tab active"
                  : "floor-tab"
              }
              onClick={() => handleFloorClick(oneFloor._id)}
            >
              {oneFloor.name}
            </button>
          ))}
        </div>

        <div className="header-buttons">
          {user && !isEditing ? (
            <button onClick={handleEdit}>Edit</button>
          ) : null}

          {isEditing ? (
            <>
              <button onClick={handleSave}>Save</button>
              <button onClick={handleCancel}>Cancel</button>
            </>
          ) : null}
        </div>
      </div>

      {floors.length === 0 ? (
        <p>No floors yet. Click Edit and add a floor.</p>
      ) : null}

      <p className="error">{error}</p>

      <div className="map-layout">
        <svg
          ref={svgRef}
          className="map"
          viewBox={`0 0 ${buildingWidth} ${buildingHeight}`}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
        >
          <rect
            x="0"
            y="0"
            width={buildingWidth}
            height={buildingHeight}
            fill="#f2f2f2"
            stroke="black"
            strokeWidth="10"
          />

          {floorRooms.map((oneRoom) => {
            const namePosition = getNamePosition(oneRoom);
            const markerPosition = getMarkerPosition(oneRoom);

            return (
              <g
                key={oneRoom._id}
                onMouseEnter={() => setHoveredRoom(oneRoom)}
                onMouseLeave={() => setHoveredRoom(null)}
              >
                {oneRoom.type === "circle" ? (
                  <circle
                    cx={oneRoom.x + oneRoom.width / 2}
                    cy={oneRoom.y + oneRoom.height / 2}
                    r={oneRoom.width / 2}
                    fill="lightblue"
                    stroke="black"
                    strokeWidth="3"
                    vectorEffect="non-scaling-stroke"
                    strokeDasharray={
                      oneRoom._id === selectedId ? "10 6" : "none"
                    }
                    style={{
                      cursor: !isEditing
                        ? "default"
                        : oneRoom._id === selectedId
                          ? "move"
                          : "pointer",
                    }}
                    onClick={() => handleRoomClick(oneRoom)}
                    onPointerDown={(event) => handlePointerDown(event, oneRoom)}
                  />
                ) : oneRoom.type === "lshape" ? (
                  <polygon
                    points={getLShapePoints(oneRoom)}
                    fill="lightblue"
                    stroke="black"
                    strokeWidth="3"
                    vectorEffect="non-scaling-stroke"
                    strokeDasharray={
                      oneRoom._id === selectedId ? "10 6" : "none"
                    }
                    style={{
                      cursor: !isEditing
                        ? "default"
                        : oneRoom._id === selectedId
                          ? "move"
                          : "pointer",
                    }}
                    onClick={() => handleRoomClick(oneRoom)}
                    onPointerDown={(event) => handlePointerDown(event, oneRoom)}
                  />
                ) : (
                  <rect
                    x={oneRoom.x}
                    y={oneRoom.y}
                    width={oneRoom.width}
                    height={oneRoom.height}
                    fill="lightblue"
                    stroke="black"
                    strokeWidth="3"
                    vectorEffect="non-scaling-stroke"
                    strokeDasharray={
                      oneRoom._id === selectedId ? "10 6" : "none"
                    }
                    style={{
                      cursor: !isEditing
                        ? "default"
                        : oneRoom._id === selectedId
                          ? "move"
                          : "pointer",
                    }}
                    onClick={() => handleRoomClick(oneRoom)}
                    onPointerDown={(event) => handlePointerDown(event, oneRoom)}
                  />
                )}
                <text
                  className="room-name"
                  x={namePosition.x}
                  y={namePosition.y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize="120"
                >
                  {oneRoom.name}
                </text>
                {getRoomSession(oneRoom._id) || getRoomDuty(oneRoom._id) ? (
                  <g
                    className={
                      getRoomSession(oneRoom._id)
                        ? "pulse-marker"
                        : "pulse-marker duty"
                    }
                  >
                    <circle
                      className="pulse-ring"
                      cx={markerPosition.x}
                      cy={markerPosition.y}
                      r="50"
                    />
                    <circle
                      className="pulse-dot"
                      cx={markerPosition.x}
                      cy={markerPosition.y}
                      r="50"
                    />
                  </g>
                ) : null}
              </g>
            );
          })}
        </svg>

        {hoveredSession && !isEditing ? (
          <div className="map-info">
            <p>
              <b>Class:</b> {hoveredSession.class.name}
            </p>
            <p>
              <b>Subject:</b> {hoveredSession.subject.name}
            </p>
            <p>
              <b>Teacher:</b>{" "}
              {getCover(hoveredSession._id)
                ? `${getCover(hoveredSession._id).substitute.name} (cover for ${hoveredSession.staff.name})`
                : hoveredSession.staff.name}
            </p>
          </div>
        ) : null}

        {hoveredDuty && !isEditing ? (
          <div className="map-info">
            <p>
              <b>Duty:</b> {hoveredDuty.period.name} (
              {hoveredDuty.period.startTime}-{hoveredDuty.period.endTime})
            </p>
            <p>
              <b>Teachers:</b> {getTeacherNames(hoveredDuty)}
            </p>
          </div>
        ) : null}

        {isEditing && selectedRoom ? (
          <div className="side-panel">
            <h2>Edit Room</h2>

            <form onSubmit={handleApply}>
              <label htmlFor="edit-name">Name:</label>
              <input
                type="text"
                value={editData.name}
                onChange={handleEditChange}
                name="name"
                id="edit-name"
                required
              />

              <label htmlFor="edit-width">
                {selectedRoom.type === "square"
                  ? "Side (cm):"
                  : selectedRoom.type === "circle"
                    ? "Diameter (cm):"
                    : "Width (cm):"}
              </label>
              <input
                type="number"
                value={editData.width}
                onChange={handleEditChange}
                name="width"
                id="edit-width"
                min="1"
                required
              />

              {selectedRoom.type === "rectangle" ||
              selectedRoom.type === "lshape" ? (
                <>
                  <label htmlFor="edit-height">Height (cm):</label>
                  <input
                    type="number"
                    value={editData.height}
                    onChange={handleEditChange}
                    name="height"
                    id="edit-height"
                    min="1"
                    required
                  />
                </>
              ) : null}

              {selectedRoom.type === "lshape" ? (
                <>
                  <label htmlFor="edit-verticalArm">
                    | arm thickness (cm):
                  </label>
                  <input
                    type="number"
                    value={editData.verticalArm}
                    onChange={handleEditChange}
                    name="verticalArm"
                    id="edit-verticalArm"
                    min="1"
                    required
                  />

                  <label htmlFor="edit-horizontalArm">
                    — arm thickness (cm):
                  </label>
                  <input
                    type="number"
                    value={editData.horizontalArm}
                    onChange={handleEditChange}
                    name="horizontalArm"
                    id="edit-horizontalArm"
                    min="1"
                    required
                  />
                </>
              ) : null}

              <button>Apply</button>
            </form>
            <p>Rotation: {selectedRoom.rotation}°</p>
            <button type="button" onClick={handleRotate}>
              Rotate 90°
            </button>
            <button type="button" onClick={handleDelete}>
              Delete
            </button>
            <button type="button" onClick={handleDone}>
              Done
            </button>
          </div>
        ) : null}

        {isEditing && !selectedRoom ? (
          <div className="side-panel">
            <div className="panel-header">
              <h2>Floors</h2>
              <button type="button" onClick={handleAddFloorClick}>
                + Add floor
              </button>
            </div>

            {showFloorForm ? (
              <form onSubmit={handleFloorSubmit}>
                <label htmlFor="floor-name">
                  {editingFloorId !== null ? "Floor name:" : "New floor name:"}
                </label>
                <input
                  type="text"
                  value={floorFormData.name}
                  onChange={handleFloorFormChange}
                  name="name"
                  id="floor-name"
                  placeholder="Ground"
                  required
                />

                <label htmlFor="floor-order">Order:</label>
                <input
                  type="number"
                  value={floorFormData.order}
                  onChange={handleFloorFormChange}
                  name="order"
                  id="floor-order"
                  placeholder="0"
                  required
                />

                <button>
                  {editingFloorId !== null ? "Update Floor" : "Add Floor"}
                </button>
                <button type="button" onClick={handleCancelFloorEdit}>
                  Cancel
                </button>
              </form>
            ) : null}

            {sortByOrder(draftFloors).map((oneFloor) => (
              <div key={oneFloor._id} className="list-row">
                <span>
                  {oneFloor.name} (order {oneFloor.order})
                </span>
                <button
                  type="button"
                  onClick={() => handleEditFloorClick(oneFloor)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteFloor(oneFloor)}
                >
                  Delete
                </button>
              </div>
            ))}

            {currentFloor ? (
              <>
                <div className="panel-header">
                  <h2>Rooms</h2>
                  <button type="button" onClick={handleAddRoomClick}>
                    + Add room
                  </button>
                </div>

                {showRoomForm ? (
                  <form onSubmit={handleAddShape}>
                    <label htmlFor="name">Room Name:</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={handleChange}
                      name="name"
                      id="name"
                      placeholder="Lab 3"
                      required
                    />

                    <p>Room Shape:</p>
                    <div className="shape-picker">
                      {SHAPES.map((oneShape) => (
                        <button
                          type="button"
                          key={oneShape.type}
                          className={
                            formData.type === oneShape.type
                              ? "shape-button active"
                              : "shape-button"
                          }
                          onClick={() => handleShapeClick(oneShape.type)}
                        >
                          <ShapeIcon type={oneShape.type} />
                          {oneShape.label}
                        </button>
                      ))}
                    </div>

                    <label htmlFor="width">
                      {formData.type === "square"
                        ? "Side (cm):"
                        : formData.type === "circle"
                          ? "Diameter (cm):"
                          : "Width (cm):"}
                    </label>
                    <input
                      type="number"
                      value={formData.width}
                      onChange={handleChange}
                      name="width"
                      id="width"
                      min="1"
                      required
                    />

                    {formData.type === "rectangle" ||
                    formData.type === "lshape" ? (
                      <>
                        <label htmlFor="height">Height (cm):</label>
                        <input
                          type="number"
                          value={formData.height}
                          onChange={handleChange}
                          name="height"
                          id="height"
                          min="1"
                          required
                        />
                      </>
                    ) : null}

                    {formData.type === "lshape" ? (
                      <>
                        <label htmlFor="verticalArm">
                          | arm thickness (cm):
                        </label>
                        <input
                          type="number"
                          value={formData.verticalArm}
                          onChange={handleChange}
                          name="verticalArm"
                          id="verticalArm"
                          min="1"
                          required
                        />

                        <label htmlFor="horizontalArm">
                          — arm thickness (cm):
                        </label>
                        <input
                          type="number"
                          value={formData.horizontalArm}
                          onChange={handleChange}
                          name="horizontalArm"
                          id="horizontalArm"
                          min="1"
                          required
                        />
                      </>
                    ) : null}

                    <button>Add</button>
                    <button type="button" onClick={handleCancelAddRoom}>
                      Cancel
                    </button>
                  </form>
                ) : null}

                {floorRooms.map((oneRoom) => (
                  <div key={oneRoom._id} className="list-row">
                    <span>{oneRoom.name}</span>
                    <button
                      type="button"
                      onClick={() => handleRoomClick(oneRoom)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteRoomClick(oneRoom)}
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default Homepage;
