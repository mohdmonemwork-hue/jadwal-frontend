import "../CSS/Signin.css";
import { useState } from "react";
import { useNavigate } from "react-router";
import { signIn } from "../services/authService";

function SignInForm({ setUser }) {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  function handleChange(event) {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    try {
      const signedInUser = await signIn(formData);
      setUser(signedInUser);
      navigate("/");
    } catch (err) {
      setError(err.response.data.message);
    }
  }

  return (
    <main className="signin-page">
      <div className="signin-side">
        <p className="signin-arabic">جدول</p>
        <p className="signin-title">JADWAL</p>
        <div className="signin-line"></div>
      </div>

      <div className="signin-main">
        <form
          className="signin-form"
          autoComplete="off"
          onSubmit={handleSubmit}
        >
          <h1>Sign In</h1>
          <p className="signin-sub">
            Welcome back. Sign in to manage the school.
          </p>

          {error ? <p className="error">{error}</p> : null}

          <label htmlFor="username">Username</label>
          <input
            type="text"
            autoComplete="off"
            id="username"
            value={formData.username}
            name="username"
            onChange={handleChange}
            required
          />

          <label htmlFor="password">Password</label>
          <input
            type="password"
            autoComplete="off"
            id="password"
            value={formData.password}
            name="password"
            onChange={handleChange}
            required
          />

          <div className="signin-buttons">
            <button className="btn-main">Sign In</button>
            <button
              type="button"
              className="btn-text"
              onClick={() => navigate("/")}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}

export default SignInForm;
