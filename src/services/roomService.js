import api from "./api";

export async function getAllRooms() {
  const response = await api.get("/rooms");
  return response.data;
}

export async function getRoomById(roomId) {
  const response = await api.get(`/rooms/${roomId}`);
  return response.data;
}

export async function createRoom(newRoom) {
  const response = await api.post("/rooms", newRoom);
  return response.data;
}

export async function updateRoom(roomId, updatedRoom) {
  const response = await api.put(`/rooms/${roomId}/edit`, updatedRoom);
  return response.data;
}

export async function deleteRoom(roomId) {
  const response = await api.delete(`/rooms/${roomId}/delete`);
  return response.data;
}
