import api from "./api";

export async function getAllTimeSheets() {
  const response = await api.get("/timesheets");
  return response.data;
}

export async function createTimeSheet(newTimeSheet) {
  const response = await api.post("/timesheets", newTimeSheet);
  return response.data;
}

export async function getTimeSheetById(timeSheetId) {
  const response = await api.get(`/timesheets/${timeSheetId}`);
  return response.data;
}

export async function updateTimeSheet(timeSheetId, updatedTimeSheet) {
  const response = await api.put(
    `/timesheets/${timeSheetId}/edit`,
    updatedTimeSheet,
  );
  return response.data;
}

export async function deleteTimeSheet(timeSheetId) {
  const response = await api.delete(`/timesheets/${timeSheetId}/delete`);
  return response.data;
}
