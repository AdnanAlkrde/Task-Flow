function Sidebar({ isOpen, onClose, activePage, onNavigate, tasks, historyTasks, displayName, t = (value) => value }) {
  const today = new Date();
  const todayString = [today.getFullYear(), String(today.getMonth() + 1).padStart(2, "0"), String(today.getDate()).padStart(2, "0")].join("-");
  const upcomingCount = tasks.filter((task) => !task.completed && task.dueDate && task.dueDate >= todayString).length;
  const completedCount = tasks.filter((task) => task.completed).length;

  const menuItems = [
    { name: t("Home"), icon: "▦", page: "Home" },
    { name: t("History"), icon: "◷", page: "History", count: historyTasks.length },
    { name: t("Upcoming"), icon: "◴", page: "Upcoming", count: upcomingCount },
    { name: t("Completed"), icon: "✓", page: "Completed", count: completedCount },
    { name: t("Settings"), icon: "⚙", page: "Settings" },
  ];

  function handleNavigation(page) {
    onNavigate(page);
    onClose();
  }

  return (
    <>
      {isOpen && <div className="sidebar-overlay" onClick={onClose} />}
      <aside className={`sidebar ${isOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-logo">
          <div className="logo-icon">T</div>
          <h2>TaskFlow</h2>
          <button className="sidebar-close" onClick={onClose} aria-label="Close menu">✕</button>
        </div>

        <div className="sidebar-section">
          <p className="sidebar-label">{t("MENU")}</p>
          <nav className="sidebar-nav">
            {menuItems.map((item) => (
              <a href="#" key={item.name} className={`nav-link ${activePage === (item.page || item.name) ? "active" : ""}`}
                onClick={(event) => { event.preventDefault(); handleNavigation(item.page); }}>
                <span>{item.icon}</span>
                {item.name}
                {item.count !== undefined && <span className="nav-count">{item.count}</span>}
              </a>
            ))}
          </nav>
        </div>

        <div className="sidebar-bottom">
          <div className="profile-avatar">{(displayName || "A").trim().charAt(0).toUpperCase()}</div>
          <div className="profile-info">
            <h4>{displayName}</h4>
            <p>{t("Free Account")}</p>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
