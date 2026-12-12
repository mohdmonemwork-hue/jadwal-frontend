import api from "./api";

export async function getAllPeriods() {
  const response = await api.get("/periods");
  return response.data;
}

export async function createPeriod(newPeriod) {
  const response = await api.post("/periods", newPeriod);
  return response.data;
}

export async function getPeriodById(periodId) {
  const response = await api.get(`/periods/${periodId}`);
  return response.data;
}

export async function updatePeriod(periodId, updatedPeriod) {
  const response = await api.put(`/periods/${periodId}/edit`, updatedPeriod);
  return response.data;
}

export async function deletePeriod(periodId) {
  const response = await api.delete(`/periods/${periodId}/delete`);
  return response.data;
}
