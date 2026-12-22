import "../CSS/Settings.css";
import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { getSettings, updateSettings } from "../services/settingService";

function SettingsPage() {
  const [formData, setFormData] = useState({
    buildingWidth: "",
    buildingHeight: "",
  });
  const [error, setError] = useState("");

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
      setError("");
      toast.success("Building size saved");
    } catch (err) {
      setError(err.response.data.error);
    }
  }

  const width = Number(formData.buildingWidth);
  const height = Number(formData.buildingHeight);
  let previewWidth = 0;
  let previewHeight = 0;

  if (width > 0 && height > 0) {
    let scale = 300 / width;

    if (180 / height < scale) {
      scale = 180 / height;
    }

    previewWidth = width * scale;
    previewHeight = height * scale;
  }

  return (
    <div className="page settings-page">
      <h1>Settings</h1>

      {error ? <p className="error">{error}</p> : null}

      <form onSubmit={handleSubmit} className="form-card settings-card">
        <h2>Building size</h2>

        <div className="form-row">
          <div>
            <label htmlFor="buildingWidth">Width (cm)</label>
            <input
              type="number"
              value={formData.buildingWidth}
              onChange={handleChange}
              name="buildingWidth"
              id="buildingWidth"
              min="1"
              required
            />
          </div>

          <div>
            <label htmlFor="buildingHeight">Height (cm)</label>
            <input
              type="number"
              value={formData.buildingHeight}
              onChange={handleChange}
              name="buildingHeight"
              id="buildingHeight"
              min="1"
              required
            />
          </div>
        </div>

        <p className="form-label">Preview</p>
        <div className="building-preview">
          {previewWidth > 0 ? (
            <div
              className="building-shape"
              style={{ width: previewWidth, height: previewHeight }}
            >
              <span>
                {width} x {height} cm
              </span>
            </div>
          ) : (
            <p className="building-empty">Type a width and height</p>
          )}
        </div>

        <button className="btn-main">Save</button>
      </form>
    </div>
  );
}

export default SettingsPage;
