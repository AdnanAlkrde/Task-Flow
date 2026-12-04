import NotificationBell from "./NotificationBell";

const pageHeadings = {
  Home: { title: "Your Productivity Space", description: "Welcome back! Here's your productivity overview." },
  History: { title: "Your Task History", description: "A record of tasks you've removed from your workspace." },
  Upcoming: { title: "Upcoming Tasks", description: "Stay prepared for your upcoming deadlines." },
  Completed: { title: "Completed Tasks", description: "Take a look at everything you've accomplished." },
  Settings: { title: "Settings", description: "Manage your TaskFlow preferences and workspace." },
};

function Header({ onOpenForm, searchQuery, onSearchChange, theme, onToggleTheme, tasks, notificationsEnabled, onOpenSidebar, activePage, t = (value) => value, language = "en" }) {
  const rawHeading = pageHeadings[activePage] || pageHeadings.Home;
  const heading = { title: t(rawHeading.title), description: t(rawHeading.description) };
  const canAddTask = activePage === "Home";

  return (
    <header className="header">
      <div className="header-title">
        <button className="menu-button" type="button" onClick={onOpenSidebar} aria-label={t("Open menu")}>☰</button>
        <div>
          <h2>{heading.title}</h2>
          <p>{heading.description}</p>
        </div>
      </div>

      <div className="header-actions">
        {activePage !== "Settings" && (
          <>
            <div className="search-box">
              <span>⌕</span>
              <input type="text" placeholder={t("Search tasks...")} value={searchQuery} onChange={(e) => onSearchChange(e.target.value)} />
            </div>
            <NotificationBell tasks={tasks} notificationsEnabled={notificationsEnabled} t={t} language={language} />
          </>
        )}
        <button className="theme-button" type="button" onClick={onToggleTheme}
          title={theme === "light" ? t("Switch to Dark Mode") : t("Switch to Light Mode")} aria-label="Toggle theme">
          {theme === "light" ? "☾" : "☀"}
        </button>
        {canAddTask && <button className="add-task-button" type="button" onClick={onOpenForm}>+ {t("Add Task")}</button>}
      </div>
    </header>
  );
}

export default Header;
