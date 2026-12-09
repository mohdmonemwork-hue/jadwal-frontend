import api from "./api";

export async function getSettings() {
  const response = await api.get("/settings");
  return response.data;
}

export async function updateSettings(updatedSettings) {
  const response = await api.put("/settings/edit", updatedSettings);
  return response.data;
}
