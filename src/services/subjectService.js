import api from "./api";

export async function getAllSubjects() {
  const response = await api.get("/subjects");
  return response.data;
}
export async function getSubjectById(subjectId) {
  const response = await api.get(`/subjects/${subjectId}`);
  return response.data;
}

export async function createSubject(newSubject) {
  const response = await api.post("/subjects", newSubject);
  return response.data;
}

export async function updateSubject(subjectId, updatedSubject) {
  const response = await api.put(`/subjects/${subjectId}/edit`, updatedSubject);
  return response.data;
}

export async function deleteSubject(subjectId) {
  const response = await api.delete(`/subjects/${subjectId}/delete`);
  return response.data;
}
