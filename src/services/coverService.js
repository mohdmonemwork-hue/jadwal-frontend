import api from "./api";

export async function getAllCovers() {
  const response = await api.get("/covers");
  return response.data;
}
export async function getCoverById(coverId) {
  const response = await api.get(`/covers/${coverId}`);
  return response.data;
}
export async function createCover(newCover) {
  const response = await api.post("/covers", newCover);
  return response.data;
}

export async function updateCover(coverId, updatedCover) {
  const response = await api.put(`/covers/${coverId}/edit`, updatedCover);
  return response.data;
}

export async function deleteCover(coverId) {
  const response = await api.delete(`/covers/${coverId}/delete`);
  return response.data;
}
