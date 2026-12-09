import api from "./api";

export async function getAllAbsences() {
  const response = await api.get("/absences");
  return response.data;
}

export async function getDayAbsences(date) {
  const response = await api.get(`/absences?date=${date}`);
  return response.data;
}

export async function createAbsence(newAbsence) {
  const response = await api.post("/absences", newAbsence);
  return response.data;
}

export async function deleteAbsence(absenceId) {
  const response = await api.delete(`/absences/${absenceId}/delete`);
  return response.data;
}
