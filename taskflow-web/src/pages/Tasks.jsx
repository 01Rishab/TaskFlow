import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

const NEXT_STATUS = { pending: "in_progress", in_progress: "done", done: "pending" };

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const loadTasks = async () => {
    const res = await api.get("/tasks");
    setTasks(res.data);
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const addTask = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/tasks", { title, due_date: dueDate || null });
      setTitle("");
      setDueDate("");
      loadTasks();
    } catch (err) {
      setError(err.response?.data?.message || "Task add nahi hua");
    }
  };

  const changeStatus = async (task) => {
    await api.put(`/tasks/${task.id}`, { status: NEXT_STATUS[task.status] });
    loadTasks();
  };

  const deleteTask = async (id) => {
    await api.delete(`/tasks/${id}`);
    loadTasks();
  };

  const logout = async () => {
    try {
      await api.post("/logout");
    } finally {
      localStorage.removeItem("token");
      navigate("/login");
    }
  };

  return (
    <div className="card wide">
      <div className="header">
        <h2>My Tasks</h2>
        <button className="link" onClick={logout}>Logout</button>
      </div>

      <form onSubmit={addTask} className="row">
        <input placeholder="Naya task..." value={title} onChange={(e) => setTitle(e.target.value)} required />
        <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        <button type="submit">Add</button>
      </form>
      {error && <p className="error">{error}</p>}

      <ul>
        {tasks.length === 0 && <p>Koi task nahi hai.</p>}
        {tasks.map((t) => (
          <li key={t.id}>
            <div>
              <strong className={t.status === "done" ? "done" : ""}>{t.title}</strong>
              {t.due_date && <small> · {t.due_date.slice(0, 10)}</small>}
            </div>
            <div className="actions">
              <button className={`badge ${t.status}`} onClick={() => changeStatus(t)}>
                {t.status}
              </button>
              <button className="danger" onClick={() => deleteTask(t.id)}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}