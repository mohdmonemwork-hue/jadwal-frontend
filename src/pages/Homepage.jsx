import "../CSS/Map.css";
import { useState, useEffect, useRef } from "react";
import { TbClock, TbEdit, TbTrash, TbRotateClockwise } from "react-icons/tb";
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
import { getAllClasses } from "../services/classService";
import { getTodayDate } from "../components/date";

const SNAP_DISTANCE = 20;
const MARKER_INSET = 80;

const SHAPES = [
  { type: "rectangle", label: "Rectangle" },
  { type: "square", label: "Square" },
  { type: "circle", label: "Circle" },
  { type: "lshape", label: "L-shape" },
];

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

  if (room.rotation === 90) {
    return { x: leftSide, y: topSide };
  }
  if (room.rotation === 180) {
    return { x: rightSide, y: topSide };
  }
  if (room.rotation === 270) {
    return { x: rightSide, y: bottomSide };
  }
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

function sortFloors(floorList) {
  const sortedFloors = [...floorList];
  sortedFloors.sort((a, b) => Number(a.order) - Number(b.order));
  return sortedFloors;
}

function findById(list, id) {
  for (let oneItem of list) {
    if (oneItem._id === id) {
      return oneItem;
    }
  }

  return null;
}

function hasHeight(type) {
  return type === "rectangle" || type === "lshape";
}

function isBox(room) {
  return room.type !== "circle" && room.type !== "lshape";
}

function getSizeLabel(type) {
  if (type === "square") {
    return "Side (cm):";
  }
  if (type === "circle") {
    return "Diameter (cm):";
  }
  return "Width (cm):";
}

function isArmTooThick(verticalArm, horizontalArm, width, height) {
  return verticalArm >= width || horizontalArm >= height;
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
  const [todaySessions, setTodaySessions] = useState([]);
  const [todayDuties, setTodayDuties] = useState([]);
  const [now, setNow] = useState(new Date());
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0, width: 0 });

  const todayName = now.toLocaleDateString("en-US", { weekday: "long" });
  const time = now.toTimeString().slice(0, 5);

  const rooms = isEditing ? draftRooms : savedRooms;
  const selectedRoom = findById(draftRooms, selectedId);
  const floors = sortFloors(isEditing ? draftFloors : savedFloors);
  const currentFloor = findById(floors, currentFloorId) || floors[0];
  const floorRooms = currentFloor
    ? rooms.filter((oneRoom) => oneRoom.floor === currentFloor._id)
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
    const newNow = new Date();
    const today = newNow.toLocaleDateString("en-US", { weekday: "long" });
    const newTime = newNow.toTimeString().slice(0, 5);

    const daySessions = allSessions.filter(
      (oneSession) => oneSession.day === today,
    );
    const activeSessions = daySessions.filter(
      (oneSession) =>
        oneSession.period.startTime <= newTime &&
        oneSession.period.endTime > newTime,
    );
    setNow(newNow);
    setTodaySessions(daySessions);
    setSessions(activeSessions);

    const allCovers = await getAllCovers();
    const todayCovers = [];

    for (let oneCover of allCovers) {
      if (oneCover.absence.date === getTodayDate()) {
        todayCovers.push(oneCover);
      }
    }

    setCovers(todayCovers);
  }

  async function loadDuties() {
    const allDuties = await getAllDuties();
    const newNow = new Date();
    const today = newNow.toLocaleDateString("en-US", { weekday: "long" });
    const newTime = newNow.toTimeString().slice(0, 5);

    const dayDuties = allDuties.filter((oneDuty) => oneDuty.day === today);
    const activeDuties = dayDuties.filter(
      (oneDuty) =>
        oneDuty.period.startTime <= newTime && oneDuty.period.endTime > newTime,
    );
    setTodayDuties(dayDuties);
    setDuties(activeDuties);
  }

  function loadLive() {
    loadSessions();
    loadDuties();
  }

  useEffect(() => {
    loadRooms();
    loadFloors();
    loadSettings();
    loadLive();

    const timer = setInterval(loadLive, 60000);

    return () => {
      clearInterval(timer);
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

  function getNextSession(roomId) {
    let nextSession = null;

    for (let oneSession of todaySessions) {
      if (
        oneSession.room &&
        oneSession.room._id === roomId &&
        oneSession.period.startTime > time &&
        (nextSession === null ||
          oneSession.period.startTime < nextSession.period.startTime)
      ) {
        nextSession = oneSession;
      }
    }

    return nextSession;
  }

  function getNextDuty(roomId) {
    let nextDuty = null;

    for (let oneDuty of todayDuties) {
      if (
        oneDuty.room &&
        oneDuty.room._id === roomId &&
        oneDuty.period.startTime > time &&
        (nextDuty === null ||
          oneDuty.period.startTime < nextDuty.period.startTime)
      ) {
        nextDuty = oneDuty;
      }
    }

    return nextDuty;
  }

  function countActiveCovers() {
    let count = 0;

    for (let oneSession of sessions) {
      if (getCover(oneSession._id)) {
        count = count + 1;
      }
    }

    return count;
  }

  function getRoomStyle(oneRoom) {
    if (!isEditing && getRoomSession(oneRoom._id)) {
      return {
        fill: getRoomSession(oneRoom._id).subject.color,
        fillOpacity: 0.25,
      };
    }

    return null;
  }

  function getMarkerColor(oneRoom) {
    if (getRoomSession(oneRoom._id)) {
      return getRoomSession(oneRoom._id).subject.color;
    }

    return "#a8873a";
  }

  function getCardPosition() {
    if (mousePosition.x + 230 > mousePosition.width) {
      return { left: mousePosition.x - 230, top: mousePosition.y + 14 };
    }

    return { left: mousePosition.x + 14, top: mousePosition.y + 14 };
  }

  function handleMouseMove(event) {
    const box = event.currentTarget.getBoundingClientRect();
    setMousePosition({
      x: event.clientX - box.left,
      y: event.clientY - box.top,
      width: box.width,
    });
  }

  const hoveredSession = hoveredRoom ? getRoomSession(hoveredRoom._id) : null;
  const hoveredDuty = hoveredRoom ? getRoomDuty(hoveredRoom._id) : null;
  const nextSession = hoveredRoom ? getNextSession(hoveredRoom._id) : null;
  const nextDuty = hoveredRoom ? getNextDuty(hoveredRoom._id) : null;

  function getShapeClass(oneRoom) {
    if (oneRoom._id === selectedId) {
      return "room-shape selected";
    }

    if (isEditing) {
      return "room-shape editable";
    }

    return "room-shape";
  }

  function getMousePosition(event) {
    const svg = svgRef.current;
    const point = new DOMPoint(event.clientX, event.clientY);
    const svgPoint = point.matrixTransform(svg.getScreenCTM().inverse());
    return { x: svgPoint.x, y: svgPoint.y };
  }

  function updateSelectedRoom(changes) {
    setDraftRooms(
      draftRooms.map((oneRoom) =>
        oneRoom._id === selectedId ? { ...oneRoom, ...changes } : oneRoom,
      ),
    );
  }

  function handleEdit() {
    setDraftRooms(savedRooms);
    setDraftFloors(savedFloors);
    setIsEditing(true);
    setError("");
  }

  async function handleSave() {
    try {
      const allSessions = await getAllSessions();
      const allDuties = await getAllDuties();
      const allClasses = await getAllClasses();

      for (let oneRoom of savedRooms) {
        if (!findById(draftRooms, oneRoom._id)) {
          let isUsed = false;

          for (let oneSession of allSessions) {
            if (oneSession.room && oneSession.room._id === oneRoom._id) {
              isUsed = true;
            }
          }

          for (let oneDuty of allDuties) {
            if (oneDuty.room && oneDuty.room._id === oneRoom._id) {
              isUsed = true;
            }
          }

          for (let oneClass of allClasses) {
            if (oneClass.homeRoom && oneClass.homeRoom._id === oneRoom._id) {
              isUsed = true;
            }
          }

          if (isUsed) {
            setError(
              `Cannot delete ${oneRoom.name}: it is still used by a class, lesson or duty`,
            );
            return;
          }
        }
      }

      for (let oneRoom of savedRooms) {
        if (!findById(draftRooms, oneRoom._id)) {
          await deleteRoom(oneRoom._id);
        }
      }

      for (let oneFloor of savedFloors) {
        if (!findById(draftFloors, oneFloor._id)) {
          await deleteFloor(oneFloor._id);
        }
      }

      let roomsToSave = draftRooms;
      let floorToShow = currentFloorId;

      for (let oneFloor of draftFloors) {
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
          const savedFloor = findById(savedFloors, oneFloor._id);

          if (
            oneFloor.name !== savedFloor.name ||
            Number(oneFloor.order) !== savedFloor.order
          ) {
            await updateFloor(oneFloor._id, {
              name: oneFloor.name,
              order: Number(oneFloor.order),
            });
          }
        }
      }

      for (let oneRoom of roomsToSave) {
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
          const savedRoom = findById(savedRooms, oneRoom._id);

          if (
            oneRoom.name !== savedRoom.name ||
            oneRoom.x !== savedRoom.x ||
            oneRoom.y !== savedRoom.y ||
            oneRoom.width !== savedRoom.width ||
            oneRoom.height !== savedRoom.height ||
            oneRoom.rotation !== savedRoom.rotation ||
            oneRoom.verticalArm !== savedRoom.verticalArm ||
            oneRoom.horizontalArm !== savedRoom.horizontalArm
          ) {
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

  function handleChange(event) {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  }

  function clearRoomForm() {
    setFormData({
      ...formData,
      name: "",
      width: "",
      height: "",
      verticalArm: "",
      horizontalArm: "",
    });
    setShowRoomForm(false);
  }

  function handleAddShape(event) {
    event.preventDefault();

    const width = Number(formData.width);
    const height = hasHeight(formData.type) ? Number(formData.height) : width;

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
      newRoom.verticalArm = Number(formData.verticalArm);
      newRoom.horizontalArm = Number(formData.horizontalArm);

      if (
        isArmTooThick(newRoom.verticalArm, newRoom.horizontalArm, width, height)
      ) {
        setError("Each arm must be thinner than the total width/height.");
        return;
      }
    }

    setDraftRooms([...draftRooms, newRoom]);
    clearRoomForm();
    setError("");
  }

  function handleEditChange(event) {
    setEditData({ ...editData, [event.target.name]: event.target.value });
  }

  function handleApply(event) {
    event.preventDefault();

    const width = Number(editData.width);
    const height = hasHeight(selectedRoom.type)
      ? Number(editData.height)
      : width;

    const changes = { name: editData.name, width: width, height: height };

    if (selectedRoom.type === "lshape") {
      changes.verticalArm = Number(editData.verticalArm);
      changes.horizontalArm = Number(editData.horizontalArm);

      if (
        isArmTooThick(changes.verticalArm, changes.horizontalArm, width, height)
      ) {
        setError("Each arm must be thinner than the total width/height.");
        return;
      }
    }

    updateSelectedRoom(changes);
    setError("");
  }

  function handleDeleteRoom(oneRoom) {
    if (!window.confirm(`Delete ${oneRoom.name}?`)) {
      return;
    }

    setDraftRooms(
      draftRooms.filter((otherRoom) => otherRoom._id !== oneRoom._id),
    );

    if (oneRoom._id === selectedId) {
      setSelectedId(null);
    }
  }

  function handleRotate() {
    const newWidth = selectedRoom.height;
    const newHeight = selectedRoom.width;
    const newX = selectedRoom.x + selectedRoom.width / 2 - newWidth / 2;
    const newY = selectedRoom.y + selectedRoom.height / 2 - newHeight / 2;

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

    updateSelectedRoom({
      x: newX,
      y: newY,
      width: newWidth,
      height: newHeight,
      rotation: (selectedRoom.rotation + 90) % 360,
      verticalArm: selectedRoom.horizontalArm,
      horizontalArm: selectedRoom.verticalArm,
    });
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

    handleCancelFloorEdit();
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

  function handleDeleteFloor(oneFloor) {
    if (!window.confirm(`Delete ${oneFloor.name} and all its rooms?`)) {
      return;
    }

    setDraftFloors(
      draftFloors.filter((otherFloor) => otherFloor._id !== oneFloor._id),
    );
    setDraftRooms(
      draftRooms.filter((oneRoom) => oneRoom.floor !== oneFloor._id),
    );
    setSelectedId(null);
    handleCancelFloorEdit();
  }

  function handleRoomClick(oneRoom) {
    if (!isEditing || selectedId !== null) {
      return;
    }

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
    if (oneRoom._id !== selectedId) {
      return;
    }

    const mouse = getMousePosition(event);
    setDragOffset({ x: mouse.x - oneRoom.x, y: mouse.y - oneRoom.y });
  }

  function handlePointerMove(event) {
    if (dragOffset === null) {
      return;
    }

    const mouse = getMousePosition(event);
    const width = selectedRoom.width;
    const height = selectedRoom.height;
    let newX = mouse.x - dragOffset.x;
    let newY = mouse.y - dragOffset.y;

    if (isBox(selectedRoom)) {
      for (let otherRoom of draftRooms) {
        if (
          otherRoom._id !== selectedId &&
          otherRoom.floor === selectedRoom.floor &&
          isBox(otherRoom)
        ) {
          const otherLeft = otherRoom.x;
          const otherRight = otherRoom.x + otherRoom.width;
          const otherTop = otherRoom.y;
          const otherBottom = otherRoom.y + otherRoom.height;

          if (newY < otherBottom && newY + height > otherTop) {
            if (Math.abs(newX - otherRight) <= SNAP_DISTANCE) {
              newX = otherRight;
            }
            if (Math.abs(newX + width - otherLeft) <= SNAP_DISTANCE) {
              newX = otherLeft - width;
            }
          }

          if (newX < otherRight && newX + width > otherLeft) {
            if (Math.abs(newY - otherBottom) <= SNAP_DISTANCE) {
              newY = otherBottom;
            }
            if (Math.abs(newY + height - otherTop) <= SNAP_DISTANCE) {
              newY = otherTop - height;
            }
          }
        }
      }
    }

    newX = Math.max(0, Math.min(newX, buildingWidth - width));
    newY = Math.max(0, Math.min(newY, buildingHeight - height));

    updateSelectedRoom({ x: newX, y: newY });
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

        <div className="map-buttons">
          {!isEditing ? (
            <span className="map-clock">
              <TbClock /> {todayName} - {time}
            </span>
          ) : null}

          {user && !isEditing ? (
            <button className="map-edit" onClick={handleEdit}>
              Edit
            </button>
          ) : null}

          {isEditing ? (
            <>
              <button className="btn-main" onClick={handleSave}>
                Save
              </button>
              <button className="btn-text" onClick={handleCancel}>
                Cancel
              </button>
            </>
          ) : null}
        </div>
      </div>

      {floors.length === 0 ? (
        <p className="muted">No floors yet. Click Edit and add a floor.</p>
      ) : null}

      {error ? <p className="error">{error}</p> : null}

      <div className="map-layout">
        <div className="map-area" onMouseMove={handleMouseMove}>
          <svg
            ref={svgRef}
            className={isEditing ? "map editing" : "map"}
            viewBox={`0 0 ${buildingWidth} ${buildingHeight}`}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
          >
            <rect
              className="building"
              x="0"
              y="0"
              width={buildingWidth}
              height={buildingHeight}
              rx="60"
            />

            {floorRooms.map((oneRoom) => (
              <g
                key={oneRoom._id}
                onMouseEnter={() => setHoveredRoom(oneRoom)}
                onMouseLeave={() => setHoveredRoom(null)}
              >
                {oneRoom.type === "circle" ? (
                  <circle
                    className={getShapeClass(oneRoom)}
                    style={getRoomStyle(oneRoom)}
                    cx={oneRoom.x + oneRoom.width / 2}
                    cy={oneRoom.y + oneRoom.height / 2}
                    r={oneRoom.width / 2}
                    onClick={() => handleRoomClick(oneRoom)}
                    onPointerDown={(event) => handlePointerDown(event, oneRoom)}
                  />
                ) : null}

                {oneRoom.type === "lshape" ? (
                  <polygon
                    className={getShapeClass(oneRoom)}
                    style={getRoomStyle(oneRoom)}
                    points={getLShapePoints(oneRoom)}
                    onClick={() => handleRoomClick(oneRoom)}
                    onPointerDown={(event) => handlePointerDown(event, oneRoom)}
                  />
                ) : null}

                {isBox(oneRoom) ? (
                  <rect
                    className={getShapeClass(oneRoom)}
                    style={getRoomStyle(oneRoom)}
                    x={oneRoom.x}
                    y={oneRoom.y}
                    width={oneRoom.width}
                    height={oneRoom.height}
                    rx="30"
                    onClick={() => handleRoomClick(oneRoom)}
                    onPointerDown={(event) => handlePointerDown(event, oneRoom)}
                  />
                ) : null}

                <text
                  className="room-name"
                  x={getNamePosition(oneRoom).x}
                  y={getNamePosition(oneRoom).y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize="120"
                >
                  {oneRoom.name}
                </text>

                {!isEditing &&
                (getRoomSession(oneRoom._id) || getRoomDuty(oneRoom._id)) ? (
                  <g className="pulse-marker">
                    <circle
                      className="pulse-ring"
                      style={{ fill: getMarkerColor(oneRoom) }}
                      cx={getMarkerPosition(oneRoom).x}
                      cy={getMarkerPosition(oneRoom).y}
                      r="50"
                    />
                    <circle
                      className="pulse-dot"
                      style={{ fill: getMarkerColor(oneRoom) }}
                      cx={getMarkerPosition(oneRoom).x}
                      cy={getMarkerPosition(oneRoom).y}
                      r="50"
                    />
                  </g>
                ) : null}
              </g>
            ))}
          </svg>

          {hoveredRoom && !isEditing ? (
            <div className="hover-card" style={getCardPosition()}>
              <h3>{hoveredRoom.name}</h3>

              <p className="card-label">NOW</p>
              {hoveredSession ? (
                <div className="card-block">
                  <span
                    className="subject-chip"
                    style={{ backgroundColor: hoveredSession.subject.color }}
                  >
                    {hoveredSession.subject.name}
                  </span>
                  <span className="card-muted">
                    {hoveredSession.period.startTime}-
                    {hoveredSession.period.endTime}
                  </span>
                  <p>
                    {hoveredSession.class.name} - {hoveredSession.staff.name}
                  </p>
                  {getCover(hoveredSession._id) ? (
                    <span className="card-cover">
                      Cover - {getCover(hoveredSession._id).substitute.name}
                    </span>
                  ) : null}
                </div>
              ) : null}

              {!hoveredSession && hoveredDuty ? (
                <div className="card-block">
                  <p>
                    Duty - {hoveredDuty.period.name} -{" "}
                    {hoveredDuty.period.startTime}-{hoveredDuty.period.endTime}
                  </p>
                  <p className="card-muted">{getTeacherNames(hoveredDuty)}</p>
                </div>
              ) : null}

              {!hoveredSession && !hoveredDuty ? (
                <p className="card-block card-muted">Free now</p>
              ) : null}

              <div className="card-next">
                <p className="card-label">NEXT</p>
                {nextSession ? (
                  <div className="card-block">
                    <span
                      className="subject-chip"
                      style={{ backgroundColor: nextSession.subject.color }}
                    >
                      {nextSession.subject.name}
                    </span>
                    <span>
                      {nextSession.class.name} - {nextSession.staff.name}
                    </span>
                    <p className="card-muted">
                      at {nextSession.period.startTime}
                    </p>
                  </div>
                ) : null}

                {!nextSession && nextDuty ? (
                  <p className="card-block">
                    Duty at {nextDuty.period.startTime}
                  </p>
                ) : null}

                {!nextSession && !nextDuty ? (
                  <p className="card-block card-muted">Nothing else today</p>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>

        {!isEditing ? (
          <div className="now-panel">
            <h3>Now</h3>
            <p className="now-count">
              {sessions.length} lessons - {duties.length} duties -{" "}
              {countActiveCovers()} covers
            </p>

            {sessions.map((oneSession) => (
              <div key={oneSession._id} className="now-row">
                <span>{oneSession.room ? oneSession.room.name : ""}</span>
                <span
                  className="subject-chip"
                  style={{ backgroundColor: oneSession.subject.color }}
                >
                  {oneSession.subject.name}
                </span>
              </div>
            ))}

            {duties.map((oneDuty) => (
              <div key={oneDuty._id} className="now-row">
                <span>{oneDuty.room ? oneDuty.room.name : ""}</span>
                <span className="now-duty">Duty</span>
              </div>
            ))}
          </div>
        ) : null}

        {isEditing && selectedRoom ? (
          <div className="map-panel">
            <h3>Edit room</h3>

            <form onSubmit={handleApply}>
              <label htmlFor="edit-name">Name</label>
              <input
                type="text"
                value={editData.name}
                onChange={handleEditChange}
                name="name"
                id="edit-name"
                required
              />

              <label htmlFor="edit-width">
                {getSizeLabel(selectedRoom.type)}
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

              {hasHeight(selectedRoom.type) ? (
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
                  <label htmlFor="edit-verticalArm">Vertical arm (cm):</label>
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
                    Horizontal arm (cm):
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

              <p className="card-muted">
                Rotation: {selectedRoom.rotation} degrees
              </p>

              <div className="panel-buttons">
                <button className="btn-main">Apply</button>
                <button
                  type="button"
                  className="icon-action"
                  onClick={handleRotate}
                  title="Rotate 90 degrees"
                >
                  <TbRotateClockwise />
                </button>
                <button
                  type="button"
                  className="icon-action delete"
                  onClick={() => handleDeleteRoom(selectedRoom)}
                  title="Delete"
                >
                  <TbTrash />
                </button>
                <button
                  type="button"
                  className="btn-text"
                  onClick={() => setSelectedId(null)}
                >
                  Done
                </button>
              </div>
            </form>
          </div>
        ) : null}

        {isEditing && !selectedRoom ? (
          <div className="map-panel">
            <div className="panel-header">
              <h3>Floors</h3>
              <button
                type="button"
                className="panel-add"
                onClick={handleAddFloorClick}
              >
                + Add
              </button>
            </div>

            {showFloorForm ? (
              <form className="panel-form" onSubmit={handleFloorSubmit}>
                <label htmlFor="floor-name">
                  {editingFloorId !== null ? "Floor name" : "New floor name"}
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

                <label htmlFor="floor-order">Order</label>
                <input
                  type="number"
                  value={floorFormData.order}
                  onChange={handleFloorFormChange}
                  name="order"
                  id="floor-order"
                  placeholder="0"
                  required
                />

                <button className="btn-main">
                  {editingFloorId !== null ? "Update Floor" : "Add Floor"}
                </button>
                <button
                  type="button"
                  className="btn-text"
                  onClick={handleCancelFloorEdit}
                >
                  Cancel
                </button>
              </form>
            ) : null}

            {sortFloors(draftFloors).map((oneFloor) => (
              <div key={oneFloor._id} className="list-row">
                <span>
                  {oneFloor.name}{" "}
                  <span className="card-muted">- order {oneFloor.order}</span>
                </span>
                <button
                  type="button"
                  className="icon-action"
                  onClick={() => handleEditFloorClick(oneFloor)}
                  title="Edit"
                >
                  <TbEdit />
                </button>
                <button
                  type="button"
                  className="icon-action delete"
                  onClick={() => handleDeleteFloor(oneFloor)}
                  title="Delete"
                >
                  <TbTrash />
                </button>
              </div>
            ))}

            {currentFloor ? (
              <>
                <div className="panel-header rooms-header">
                  <h3>Rooms</h3>
                  <button
                    type="button"
                    className="panel-add"
                    onClick={() => setShowRoomForm(true)}
                  >
                    + Add
                  </button>
                </div>

                {showRoomForm ? (
                  <form className="panel-form" onSubmit={handleAddShape}>
                    <label htmlFor="name">Room name</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={handleChange}
                      name="name"
                      id="name"
                      placeholder="Lab 3"
                      required
                    />

                    <p className="form-label">Shape</p>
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
                          onClick={() =>
                            setFormData({ ...formData, type: oneShape.type })
                          }
                        >
                          <svg viewBox="0 0 40 40" width="32" height="32">
                            {oneShape.type === "rectangle" ? (
                              <rect x="4" y="10" width="32" height="20" />
                            ) : null}
                            {oneShape.type === "square" ? (
                              <rect x="8" y="8" width="24" height="24" />
                            ) : null}
                            {oneShape.type === "circle" ? (
                              <circle cx="20" cy="20" r="14" />
                            ) : null}
                            {oneShape.type === "lshape" ? (
                              <polygon points="6,4 16,4 16,26 34,26 34,36 6,36" />
                            ) : null}
                          </svg>
                          {oneShape.label}
                        </button>
                      ))}
                    </div>

                    <label htmlFor="width">{getSizeLabel(formData.type)}</label>
                    <input
                      type="number"
                      value={formData.width}
                      onChange={handleChange}
                      name="width"
                      id="width"
                      min="1"
                      required
                    />

                    {hasHeight(formData.type) ? (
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
                        <label htmlFor="verticalArm">Vertical arm (cm):</label>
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
                          Horizontal arm (cm):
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

                    <button className="btn-main">Add</button>
                    <button
                      type="button"
                      className="btn-text"
                      onClick={clearRoomForm}
                    >
                      Cancel
                    </button>
                  </form>
                ) : null}

                {floorRooms.map((oneRoom) => (
                  <div key={oneRoom._id} className="list-row">
                    <span>{oneRoom.name}</span>
                    <button
                      type="button"
                      className="icon-action"
                      onClick={() => handleRoomClick(oneRoom)}
                      title="Edit"
                    >
                      <TbEdit />
                    </button>
                    <button
                      type="button"
                      className="icon-action delete"
                      onClick={() => handleDeleteRoom(oneRoom)}
                      title="Delete"
                    >
                      <TbTrash />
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
