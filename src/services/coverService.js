import api from "./api";

export async function getAllCovers() {
  const response = await api.get("/covers");
  return response.data;
}

export async function getAbsenceCovers(absenceId) {
  const response = await api.get(`/covers?absence=${absenceId}`);
  return response.data;
}

export async function getFreeStaff(sessionId, absenceId) {
  const response = await api.get(
    `/covers/free-staff?session=${sessionId}&absence=${absenceId}`,
  );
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
