import api from "./api";

export async function getAllFloors() {
  const response = await api.get("/floors");
  return response.data;
}

export async function createFloor(newFloor) {
  const response = await api.post("/floors", newFloor);
  return response.data;
}

export async function updateFloor(floorId, updatedFloor) {
  const response = await api.put(`/floors/${floorId}/edit`, updatedFloor);
  return response.data;
}

export async function deleteFloor(floorId) {
  const response = await api.delete(`/floors/${floorId}/delete`);
  return response.data;
}
