import api from "./api";

export async function sendCoverEmail(coverId) {
  const response = await api.post(`/emails/covers/${coverId}`);
  return response.data;
}

export async function sendTimetableEmail(staffId) {
  const response = await api.post(`/emails/timetable/${staffId}`);
  return response.data;
}
