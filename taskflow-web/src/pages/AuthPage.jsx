import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

export default function AuthPage() {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    password_confirmation: "",
  });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const url = mode === "login" ? "/login" : "/register";
      const payload =
        mode === "login"
          ? { email: form.email, password: form.password }
          : form;
      const res = await api.post(url, payload);
      localStorage.setItem("token", res.data.access_token);
      navigate("/");
    } catch (err) {
      const data = err.response?.data;
      const firstError = data?.errors
        ? Object.values(data.errors)[0][0]
        : data?.message;
      setError(firstError || "Something went wrong");
    }
  };

  return (
    <div className="card">
      <h2>{mode === "login" ? "Login" : "Register"}</h2>
      {error && <p className="error">{error}</p>}
      <form onSubmit={handleSubmit}>
        {mode === "register" && (
          <input name="name" placeholder="Name" value={form.name} onChange={handleChange} required />
        )}
        <input name="email" type="email" placeholder="Email" value={form.email} onChange={handleChange} required />
        <input name="password" type="password" placeholder="Password" value={form.password} onChange={handleChange} required />
        {mode === "register" && (
          <input name="password_confirmation" type="password" placeholder="Confirm password" value={form.password_confirmation} onChange={handleChange} required />
        )}
        <button type="submit">{mode === "login" ? "Login" : "Create account"}</button>
      </form>
      <p className="switch" onClick={() => setMode(mode === "login" ? "register" : "login")}>
        {mode === "login" ? "Account nahi hai? Register karo" : "Pehle se account hai? Login karo"}
      </p>
    </div>
  );
}