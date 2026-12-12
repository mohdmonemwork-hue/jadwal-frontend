import api from "./api";

export async function getAllAbsences() {
  const response = await api.get("/absences");
  return response.data;
}
export async function getAbsenceById(absenceId) {
  const response = await api.get(`/absences/${absenceId}`);
  return response.data;
}

export async function createAbsence(newAbsence) {
  const response = await api.post("/absences", newAbsence);
  return response.data;
}
export async function updateAbsence(absenceId, updatedAbsence) {
  const response = await api.put(`/absences/${absenceId}/edit`, updatedAbsence);
  return response.data;
}
export async function deleteAbsence(absenceId) {
  const response = await api.delete(`/absences/${absenceId}/delete`);
  return response.data;
}
