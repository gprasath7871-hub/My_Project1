import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Circle, ClipboardList, Clock3, LogOut, Plus, Search, Sparkles, Trash2, Pencil, X } from "lucide-react";
import api from "./api";

const emptyForm = { title: "", description: "", category: "College", priority: "Medium", dueDate: "" };

function App() {
  const [token, setToken] = useState(localStorage.getItem("smarttask_token"));
  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState({ name: "", email: "", password: "" });
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [plan, setPlan] = useState("");
  const [planLoading, setPlanLoading] = useState(false);

  const request = async (fn) => {
    setMessage("");
    try { await fn(); }
    catch (e) { setMessage(e.response?.data?.message || "Something went wrong. Check that the backend is running."); }
  };

  const loadTasks = async () => {
    const { data } = await api.get("/tasks");
    setTasks(data);
  };

  useEffect(() => {
    if (!token) return;
    request(async () => {
      const { data } = await api.get("/auth/me");
      setUser(data.user);
      await loadTasks();
    });
  }, [token]);

  const stats = useMemo(() => ({
    total: tasks.length,
    done: tasks.filter(t => t.completed).length,
    pending: tasks.filter(t => !t.completed).length,
    high: tasks.filter(t => !t.completed && t.priority === "High").length
  }), [tasks]);

  const visibleTasks = useMemo(() => tasks.filter(t => {
    const matchesSearch = `${t.title} ${t.description} ${t.category}`.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === "All" || (filter === "Pending" ? !t.completed : filter === "Completed" ? t.completed : t.priority === filter);
    return matchesSearch && matchesFilter;
  }), [tasks, search, filter]);

  const handleAuth = async (e) => {
    e.preventDefault();
    await request(async () => {
      const endpoint = authMode === "login" ? "/auth/login" : "/auth/register";
      const { data } = await api.post(endpoint, authForm);
      localStorage.setItem("smarttask_token", data.token);
      setToken(data.token);
      setUser(data.user);
    });
  };

  const logout = () => {
    localStorage.removeItem("smarttask_token");
    setToken(null); setUser(null); setTasks([]); setPlan("");
  };

  const saveTask = async (e) => {
    e.preventDefault();
    await request(async () => {
      if (editingId) await api.put(`/tasks/${editingId}`, form);
      else await api.post("/tasks", form);
      await loadTasks();
      setForm(emptyForm); setEditingId(null); setShowForm(false);
    });
  };

  const editTask = (task) => {
    setEditingId(task._id);
    setForm({
      title: task.title, description: task.description || "", category: task.category || "College",
      priority: task.priority, dueDate: task.dueDate ? task.dueDate.slice(0, 10) : ""
    });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleTask = (task) => request(async () => {
    await api.put(`/tasks/${task._id}`, { completed: !task.completed });
    await loadTasks();
  });

  const deleteTask = (id) => request(async () => {
    if (!window.confirm("Delete this task?")) return;
    await api.delete(`/tasks/${id}`);
    await loadTasks();
  });

  const generatePlan = () => request(async () => {
    setPlanLoading(true);
    try {
      const { data } = await api.post("/ai/study-plan");
      setPlan(data.plan);
    } finally { setPlanLoading(false); }
  });

  if (!token || !user) {
    return <main className="auth-page">
      <section className="auth-card">
        <div className="brand-mark"><ClipboardList size={25} /></div>
        <p className="eyebrow">STUDENT PRODUCTIVITY</p>
        <h1>{authMode === "login" ? "Welcome back" : "Create your account"}</h1>
        <p className="muted">Plan your work. Focus on what matters.</p>
        {message && <div className="alert">{message}</div>}
        <form onSubmit={handleAuth} className="stack">
          {authMode === "register" && <label>Your name<input required value={authForm.name} onChange={e => setAuthForm({ ...authForm, name: e.target.value })} placeholder="Enter your name" /></label>}
          <label>Email address<input required type="email" value={authForm.email} onChange={e => setAuthForm({ ...authForm, email: e.target.value })} placeholder="you@example.com" /></label>
          <label>Password<input required minLength="6" type="password" value={authForm.password} onChange={e => setAuthForm({ ...authForm, password: e.target.value })} placeholder="At least 6 characters" /></label>
          <button className="primary full" type="submit">{authMode === "login" ? "Log in" : "Create account"}</button>
        </form>
        <p className="switch-auth">{authMode === "login" ? "New to SmartTask?" : "Already have an account?"} <button className="link-button" onClick={() => { setAuthMode(authMode === "login" ? "register" : "login"); setMessage(""); }}>{authMode === "login" ? "Create account" : "Log in"}</button></p>
      </section>
    </main>;
  }

  return <div className="app-shell">
    <header className="topbar">
      <div className="brand"><span className="brand-mark small"><ClipboardList size={19} /></span><strong>SmartTask</strong></div>
      <div className="user-area"><span className="avatar">{user.name?.[0]?.toUpperCase()}</span><span>{user.name}</span><button className="icon-button" title="Log out" onClick={logout}><LogOut size={18} /></button></div>
    </header>

    <main className="container">
      <section className="welcome-row">
        <div><p className="eyebrow">YOUR PERSONAL WORKSPACE</p><h1>Good day, {user.name.split(" ")[0]} <span>✦</span></h1><p className="muted">Small steps every day lead to big results.</p></div>
        <button className="primary" onClick={() => { setForm(emptyForm); setEditingId(null); setShowForm(!showForm); }}><Plus size={18} /> Add task</button>
      </section>

      {message && <div className="alert">{message}<button onClick={() => setMessage("")}><X size={16}/></button></div>}

      <section className="stats-grid">
        <Stat icon={<ClipboardList />} label="Total tasks" value={stats.total} tone="purple" />
        <Stat icon={<Clock3 />} label="Pending" value={stats.pending} tone="orange" />
        <Stat icon={<CheckCircle2 />} label="Completed" value={stats.done} tone="green" />
        <Stat icon={<Sparkles />} label="High priority" value={stats.high} tone="pink" />
      </section>

      {showForm && <section className="panel task-form-panel">
        <div className="panel-heading"><div><h2>{editingId ? "Edit task" : "Create a task"}</h2><p className="muted">Add the details and keep moving.</p></div><button className="icon-button" onClick={() => setShowForm(false)}><X /></button></div>
        <form onSubmit={saveTask} className="task-form">
          <label className="wide">Task title<input required maxLength="120" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="e.g. Complete Java assignment" /></label>
          <label className="wide">Description<textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Add a short note..." rows="2" /></label>
          <label>Category<select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}><option>College</option><option>Personal</option><option>Project</option><option>Learning</option></select></label>
          <label>Priority<select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}><option>Low</option><option>Medium</option><option>High</option></select></label>
          <label>Due date<input type="date" value={form.dueDate} onChange={e => setForm({ ...form, dueDate: e.target.value })} /></label>
          <div className="form-actions"><button className="primary" type="submit">{editingId ? "Save changes" : "Add task"}</button><button type="button" className="secondary" onClick={() => { setShowForm(false); setEditingId(null); setForm(emptyForm); }}>Cancel</button></div>
        </form>
      </section>}

      <section className="panel">
        <div className="panel-heading task-heading"><div><h2>Your tasks</h2><p className="muted">Keep track of what needs to get done.</p></div><div className="searchbox"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search tasks..." /></div></div>
        <div className="filters">{["All", "Pending", "Completed", "High", "Medium", "Low"].map(f => <button key={f} onClick={() => setFilter(f)} className={filter === f ? "filter active" : "filter"}>{f}</button>)}</div>
        {visibleTasks.length === 0 ? <div className="empty"><div className="empty-icon"><ClipboardList size={25}/></div><h3>No tasks found</h3><p className="muted">Add a task or change your search filter.</p></div> :
          <div className="task-list">{visibleTasks.map(task => <article className={`task-item ${task.completed ? "is-done" : ""}`} key={task._id}>
            <button className="check-button" title="Toggle completed" onClick={() => toggleTask(task)}>{task.completed ? <CheckCircle2 className="checked"/> : <Circle />}</button>
            <div className="task-info"><h3>{task.title}</h3>{task.description && <p>{task.description}</p>}<div className="task-meta"><span>{task.category}</span>{task.dueDate && <span>Due {new Date(task.dueDate).toLocaleDateString()}</span>}<span className={`priority ${task.priority.toLowerCase()}`}>{task.priority}</span></div></div>
            <div className="task-actions"><button className="icon-button" title="Edit" onClick={() => editTask(task)}><Pencil size={17}/></button><button className="icon-button danger" title="Delete" onClick={() => deleteTask(task._id)}><Trash2 size={17}/></button></div>
          </article>)}</div>}
      </section>

      <section className="ai-panel">
        <div className="ai-icon"><Sparkles size={22}/></div>
        <div className="ai-copy"><p className="eyebrow">SMART ASSISTANT</p><h2>Need help planning your day?</h2><p>Generate a study plan from your pending tasks. Add a Gemini API key to enable AI-generated suggestions.</p></div>
        <button className="ai-button" onClick={generatePlan} disabled={planLoading}>{planLoading ? "Generating..." : "Generate study plan"} <Sparkles size={17}/></button>
        {plan && <div className="plan-result"><h3>Your study plan</h3><p>{plan}</p></div>}
      </section>
      <footer>Made for focused learning <span>✦</span></footer>
    </main>
  </div>;
}

function Stat({ icon, label, value, tone }) {
  return <div className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><div><p>{label}</p><strong>{value}</strong></div></div>;
}

export default App;
