import { useEffect, useMemo, useState } from "react";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import Dashboard from "./pages/Dashboard";
import TaskForm from "./components/TaskForm";
import Settings from "./pages/Settings";
import AuthScreen from "./components/AuthScreen";
import { translate } from "./translations";
import "./styles/App.css";

function readStorage(key, fallback = []) {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; }
  catch (error) { console.error(`Error loading ${key}:`, error); return fallback; }
}
function userKey(userId, suffix) { return `taskflow-user-${userId}-${suffix}`; }

function App() {
  const [language, setLanguage] = useState(() => localStorage.getItem("taskflow-language") || "en");
  const [currentUser, setCurrentUser] = useState(() => {
    const id = localStorage.getItem("taskflow-current-user");
    if (!id) return null;
    return readStorage("taskflow-users", []).find((user) => user.id === id) || null;
  });
  const [tasks, setTasks] = useState(() => {
    const id = localStorage.getItem("taskflow-current-user");
    return id ? readStorage(userKey(id, "tasks"), []) : [];
  });
  const [historyTasks, setHistoryTasks] = useState(() => {
    const id = localStorage.getItem("taskflow-current-user");
    return id ? readStorage(userKey(id, "history"), []) : [];
  });
  const [theme, setTheme] = useState(() => localStorage.getItem("taskflow-theme") || "light");
  const [notificationsEnabled, setNotificationsEnabled] = useState(() => localStorage.getItem("taskflow-notifications-enabled") !== "false");
  const [displayName, setDisplayName] = useState(() => currentUser?.name || currentUser?.email?.split("@")[0] || localStorage.getItem("taskflow-display-name") || "Adnan Alkrde");
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activePage, setActivePage] = useState("Home");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [sortFilter, setSortFilter] = useState("Default");
  const t = (value) => translate(language, value);

  useEffect(() => { localStorage.setItem("taskflow-language", language); document.documentElement.lang = language; document.documentElement.dir = "ltr"; }, [language]);
  useEffect(() => { if (currentUser) localStorage.setItem(userKey(currentUser.id, "tasks"), JSON.stringify(tasks)); }, [tasks, currentUser]);
  useEffect(() => { if (currentUser) localStorage.setItem(userKey(currentUser.id, "history"), JSON.stringify(historyTasks)); }, [historyTasks, currentUser]);
  useEffect(() => localStorage.setItem("taskflow-theme", theme), [theme]);
  useEffect(() => localStorage.setItem("taskflow-notifications-enabled", String(notificationsEnabled)), [notificationsEnabled]);
  useEffect(() => localStorage.setItem("taskflow-display-name", displayName), [displayName]);

  function handleLogin(user, isNewUser) {
    const oldTasks = readStorage("taskflow-tasks", []);
    const oldHistory = readStorage("taskflow-history", []);
    const savedTasks = readStorage(userKey(user.id, "tasks"), isNewUser ? oldTasks : []);
    const savedHistory = readStorage(userKey(user.id, "history"), isNewUser ? oldHistory : []);
    setTasks(savedTasks);
    setHistoryTasks(savedHistory);
    setCurrentUser(user);
    setDisplayName(user.name || user.email.split("@")[0]);
    setActivePage("Home");
    setSearchQuery("");
    localStorage.setItem("taskflow-current-user", user.id);
    if (isNewUser) {
      localStorage.removeItem("taskflow-tasks");
      localStorage.removeItem("taskflow-history");
    }
  }

  function logout() {
    if (!window.confirm(t("Are you sure you want to sign out?"))) return;
    localStorage.removeItem("taskflow-current-user");
    setCurrentUser(null);
    setTasks([]);
    setHistoryTasks([]);
    setShowForm(false);
    setActivePage("Home");
  }

  function updateDisplayName(name) {
    setDisplayName(name);
    if (currentUser) {
      const updatedUser = { ...currentUser, name };
      const users = readStorage("taskflow-users", []);
      localStorage.setItem("taskflow-users", JSON.stringify(users.map((user) => user.id === currentUser.id ? updatedUser : user)));
      setCurrentUser(updatedUser);
    }
  }
  function toggleTheme() { setTheme((previous) => previous === "light" ? "dark" : "light"); }
  function importBackup(backup) { setTasks(backup.tasks); setHistoryTasks(backup.historyTasks); }
  function openAddForm() { if (!currentUser) return; setEditingTask(null); setShowForm(true); }
  function openEditForm(task) { setEditingTask(task); setShowForm(true); }
  function closeForm() { setShowForm(false); setEditingTask(null); }
  function addTask(newTask) { setTasks((previous) => [...previous, newTask]); }
  function updateTask(updatedTask) { setTasks((previous) => previous.map((task) => task.id === updatedTask.id ? updatedTask : task)); }
  function deleteTask(taskId) {
    const taskToArchive = tasks.find((task) => task.id === taskId);
    if (!taskToArchive) return;
    setHistoryTasks((previous) => [{ ...taskToArchive, deletedAt: new Date().toISOString() }, ...previous.filter((task) => task.id !== taskId)]);
    setTasks((previous) => previous.filter((task) => task.id !== taskId));
  }
  function restoreHistoryTask(taskId) {
    const taskToRestore = historyTasks.find((task) => task.id === taskId);
    if (!taskToRestore) return;
    const restoredTask = { ...taskToRestore }; delete restoredTask.deletedAt;
    setTasks((previous) => previous.some((task) => task.id === taskId) ? previous : [...previous, restoredTask]);
    setHistoryTasks((previous) => previous.filter((task) => task.id !== taskId));
  }
  function permanentlyDeleteHistoryTask(taskId) { setHistoryTasks((previous) => previous.filter((task) => task.id !== taskId)); }
  function toggleTask(taskId) { setTasks((previous) => previous.map((task) => task.id === taskId ? { ...task, completed: !task.completed } : task)); }

  const filteredTasks = useMemo(() => tasks.filter((task) => {
    const matchesSearch = (task.title || "").toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = activePage !== "Home" || statusFilter === "All" || (statusFilter === "Completed" && task.completed) || (statusFilter === "In Progress" && !task.completed);
    const matchesPriority = priorityFilter === "All" || task.priority === priorityFilter;
    return matchesSearch && matchesStatus && matchesPriority;
  }), [tasks, searchQuery, activePage, statusFilter, priorityFilter]);
  const sortedTasks = useMemo(() => [...filteredTasks].sort((a, b) => {
    if (sortFilter === "Due Date") { if (!a.dueDate) return 1; if (!b.dueDate) return -1; return a.dueDate.localeCompare(b.dueDate); }
    if (sortFilter === "Priority") { const order = { High: 1, Medium: 2, Low: 3 }; return (order[a.priority] || 4) - (order[b.priority] || 4); }
    if (sortFilter === "Newest") return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    return 0;
  }), [filteredTasks, sortFilter]);
  const filteredHistoryTasks = historyTasks.filter((task) => {
    const matchesSearch = (task.title || "").toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPriority = priorityFilter === "All" || task.priority === priorityFilter;
    return matchesSearch && matchesPriority;
  }).sort((a, b) => new Date(b.deletedAt || b.createdAt || 0) - new Date(a.deletedAt || a.createdAt || 0));

  if (!currentUser) return <AuthScreen onLogin={handleLogin} language={language} onLanguageChange={setLanguage} />;

  return (
    <div className={`app ${theme}-theme`}>
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} activePage={activePage} onNavigate={setActivePage} tasks={tasks} historyTasks={historyTasks} displayName={displayName} t={t} />
      <main className="main-content">
        <Header onOpenForm={openAddForm} searchQuery={searchQuery} onSearchChange={setSearchQuery} theme={theme} onToggleTheme={toggleTheme} tasks={tasks} notificationsEnabled={notificationsEnabled} onOpenSidebar={() => setIsSidebarOpen(true)} activePage={activePage} t={t} language={language} />
        {activePage === "Settings" ? (
          <Settings theme={theme} onThemeChange={setTheme} notificationsEnabled={notificationsEnabled} onNotificationsChange={setNotificationsEnabled} displayName={displayName} onDisplayNameChange={updateDisplayName} tasks={tasks} historyTasks={historyTasks} onImportData={importBackup} currentUser={currentUser} onLogout={logout} language={language} onLanguageChange={setLanguage} t={t} />
        ) : (
          <Dashboard activePage={activePage} tasks={tasks} filteredTasks={sortedTasks} historyTasks={filteredHistoryTasks} allHistoryTasks={historyTasks} onOpenForm={openAddForm} onEditTask={openEditForm} onDeleteTask={deleteTask} onDeleteHistoryTask={permanentlyDeleteHistoryTask} onRestoreHistoryTask={restoreHistoryTask} onToggleTask={toggleTask} statusFilter={statusFilter} onStatusFilterChange={setStatusFilter} priorityFilter={priorityFilter} onPriorityFilterChange={setPriorityFilter} sortFilter={sortFilter} onSortFilterChange={setSortFilter} displayName={displayName} t={t} language={language} />
        )}
        {showForm && <div className="modal-overlay"><div className="modal-content"><div className="modal-header"><h2>{editingTask ? t("Edit Task") : t("Add New Task")}</h2><button type="button" className="close-modal" onClick={closeForm}>×</button></div><TaskForm task={editingTask} onAddTask={addTask} onUpdateTask={updateTask} onClose={closeForm} t={t} /></div></div>}
      </main>
    </div>
  );
}
export default App;
