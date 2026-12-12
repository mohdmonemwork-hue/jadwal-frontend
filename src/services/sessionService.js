import api from "./api";

export async function getAllSessions() {
  const response = await api.get("/sessions");
  return response.data;
}
export async function getSessionById(sessionId) {
  const response = await api.get(`/sessions/${sessionId}`);
  return response.data;
}

export async function createSession(newSession) {
  const response = await api.post("/sessions", newSession);
  return response.data;
}

export async function updateSession(sessionId, updatedSession) {
  const response = await api.put(`/sessions/${sessionId}/edit`, updatedSession);
  return response.data;
}

export async function deleteSession(sessionId) {
  const response = await api.delete(`/sessions/${sessionId}/delete`);
  return response.data;
}
