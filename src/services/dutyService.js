import api from "./api";

export async function getAllDuties() {
  const response = await api.get("/duties");
  return response.data;
}

export async function createDuty(newDuty) {
  const response = await api.post("/duties", newDuty);
  return response.data;
}

export async function getDutyById(dutyId) {
  const response = await api.get(`/duties/${dutyId}`);
  return response.data;
}

export async function updateDuty(dutyId, updatedDuty) {
  const response = await api.put(`/duties/${dutyId}/edit`, updatedDuty);
  return response.data;
}

export async function deleteDuty(dutyId) {
  const response = await api.delete(`/duties/${dutyId}/delete`);
  return response.data;
}
