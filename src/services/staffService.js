import api from "./api";

export async function createStaff(newStaff) {
  const response = await api.post("/staff", newStaff);
  return response.data;
}

export async function getAllStaff() {
  const response = await api.get("/staff");
  return response.data;
}

export async function getStaffById(staffId) {
  const response = await api.get(`/staff/${staffId}`);
  return response.data;
}

export async function updateStaff(staffId, updatedStaff) {
  const response = await api.put(`/staff/${staffId}/edit`, updatedStaff);
  return response.data;
}

export async function deleteStaff(staffId) {
  const response = await api.delete(`/staff/${staffId}/delete`);
  return response.data;
}

export async function getStaffSubject(subjectId) {
  const response = await api.get(`/staff?subject=${subjectId}`);
  return response.data;
}
