import { useState, useEffect } from "react";
import { getSettings, updateSettings } from "../services/settingService";

function SettingsPage() {
  const [formData, setFormData] = useState({
    buildingWidth: "",
    buildingHeight: "",
  });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadSettings() {
    const response = await getSettings();
    setFormData({
      buildingWidth: response.buildingWidth,
      buildingHeight: response.buildingHeight,
    });
  }

  useEffect(() => {
    loadSettings();
  }, []);

  function handleChange(event) {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    try {
      await updateSettings({
        buildingWidth: Number(formData.buildingWidth),
        buildingHeight: Number(formData.buildingHeight),
      });
      setMessage("Building size saved.");
      setError("");
    } catch (err) {
      setError(err.response.data.error);
      setMessage("");
    }
  }

  return (
    <div className="page settings-page">
      <h1>Settings</h1>

      <p className="error">{error}</p>
      <p>{message}</p>

      <form onSubmit={handleSubmit} className="side-panel">
        <h2>Building size</h2>

        <label htmlFor="buildingWidth">Width (cm):</label>
        <input
          type="number"
          value={formData.buildingWidth}
          onChange={handleChange}
          name="buildingWidth"
          id="buildingWidth"
          min="1"
          required
        />

        <label htmlFor="buildingHeight">Height (cm):</label>
        <input
          type="number"
          value={formData.buildingHeight}
          onChange={handleChange}
          name="buildingHeight"
          id="buildingHeight"
          min="1"
          required
        />

        <button>Save</button>
      </form>
    </div>
  );
}

export default SettingsPage;
