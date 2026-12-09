import api from "./api";

export async function getAllClasses() {
  const response = await api.get("/classes");
  return response.data;
}

export async function getClassById(classId) {
  const response = await api.get(`/classes/${classId}`);
  return response.data;
}

export async function createClass(newClass) {
  const response = await api.post("/classes", newClass);
  return response.data;
}

export async function updateClass(classId, updatedClass) {
  const response = await api.put(`/classes/${classId}/edit`, updatedClass);
  return response.data;
}

export async function deleteClass(classId) {
  const response = await api.delete(`/classes/${classId}/delete`);
  return response.data;
}
