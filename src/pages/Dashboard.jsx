import { useState } from "react";
import CalendarView from "../components/CalendarView";

function Dashboard({
  tasks, filteredTasks, historyTasks, allHistoryTasks = [], activePage, onOpenForm, onEditTask,
  onDeleteTask, onDeleteHistoryTask, onRestoreHistoryTask, onToggleTask, statusFilter,
  onStatusFilterChange, priorityFilter, onPriorityFilterChange,
  sortFilter, onSortFilterChange, displayName = "Adnan Alkrde", t = (value) => value, language = "en",
}) {
  const [viewMode, setViewMode] = useState("List");
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((task) => task.completed).length;
  const inProgressTasks = totalTasks - completedTasks;
  const today = new Date().toLocaleDateString("en-CA");
  const overdueTasks = tasks.filter((task) => !task.completed && task.dueDate && task.dueDate < today).length;
  const completionRate = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);
  const weeklyActivity = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));
    const nextDate = new Date(date);
    nextDate.setDate(nextDate.getDate() + 1);
    const count = [...tasks, ...allHistoryTasks].filter((task) => {
      if (!task.createdAt) return false;
      const createdAt = new Date(task.createdAt);
      return !Number.isNaN(createdAt.getTime()) && createdAt >= date && createdAt < nextDate;
    }).length;
    return {
      label: new Intl.DateTimeFormat(language === "ar" ? "ar" : "en", { weekday: "short" }).format(date),
      count,
      dateKey: date.toISOString().slice(0, 10),
    };
  });
  const weeklyMax = Math.max(...weeklyActivity.map((day) => day.count), 1);
  const weeklyTotal = weeklyActivity.reduce((sum, day) => sum + day.count, 0);

  let pageTasks = filteredTasks;
  if (activePage === "Upcoming") {
    pageTasks = filteredTasks.filter((task) => !task.completed && task.dueDate && task.dueDate >= today)
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  }
  if (activePage === "Completed") pageTasks = filteredTasks.filter((task) => task.completed);

  const pageTitles = {
    Home: { title: t("Today's Tasks"), description: t("Keep track of your daily activities") },
    History: { title: t("Task History"), description: t("Tasks you've deleted are safely kept here") },
    Upcoming: { title: t("Upcoming Tasks"), description: t("Keep track of your upcoming deadlines") },
    Completed: { title: t("Completed Tasks"), description: t("Review your successfully completed tasks") },
  };
  const currentPage = pageTitles[activePage] || pageTitles.Home;
  const showStatusFilter = activePage === "Home";
  const showFilters = viewMode === "List" && (activePage === "Home" || activePage === "History");

  function permanentlyDelete(taskId) {
    if (window.confirm(t("Delete this task permanently? This action cannot be undone."))) {
      onDeleteHistoryTask(taskId);
    }
  }

  return (
    <div className="dashboard-content">
      {activePage === "Home" && (
        <>
          <div className="welcome-section">
            <div>
              <h1>{t("Good morning")}, {displayName.split(" ")[0]} 👋</h1>
              <p>{t("Let's make today productive!")}</p>
            </div>
            <div className="date-display"><span>📅</span><p>{t("My Workspace")}</p></div>
          </div>

          <div className="stats-grid">
            <div className="stat-card"><div className="stat-icon blue">▦</div><p>{t("Total Tasks")}</p><h2>{totalTasks}</h2><span>{t("All your tasks")}</span></div>
            <div className="stat-card"><div className="stat-icon orange">◷</div><p>{t("In Progress")}</p><h2>{inProgressTasks}</h2><span>{t("Tasks in progress")}</span></div>
            <div className="stat-card"><div className="stat-icon green">✓</div><p>{t("Completed")}</p><h2>{completedTasks}</h2><span>{t("Successfully completed")}</span></div>
            <div className="stat-card"><div className="stat-icon red">!</div><p>{t("Overdue")}</p><h2>{overdueTasks}</h2><span>{t("Tasks need attention")}</span></div>
          </div>

          <div className="insights-grid">
            <section className="insight-card productivity-card">
              <div className="insight-heading">
                <div><h2>{t("Productivity Overview")}</h2><p>{t("Your task completion progress")}</p></div>
                <span className="insight-heading-icon">◉</span>
              </div>
              <div className="productivity-content">
                <div className="progress-ring" style={{ "--progress": `${completionRate}%` }}>
                  <div className="progress-ring-inner">
                    <strong>{completionRate}%</strong>
                    <span>{t("Completed")}</span>
                  </div>
                </div>
                <div className="progress-details">
                  <div className="progress-detail-row"><span><i className="progress-dot completed-dot" />{t("Completed")}</span><strong>{completedTasks}</strong></div>
                  <div className="progress-detail-row"><span><i className="progress-dot active-dot" />{t("In Progress")}</span><strong>{inProgressTasks}</strong></div>
                  <div className="progress-detail-caption">{totalTasks === 0 ? t("Add tasks to see your progress.") : t("Keep going, every task counts!")}</div>
                </div>
              </div>
            </section>

            <section className="insight-card weekly-card">
              <div className="insight-heading">
                <div><h2>{t("Weekly Activity")}</h2><p>{t("Tasks created over the last 7 days")}</p></div>
                <span className="weekly-total"><strong>{weeklyTotal}</strong><small>{t("This week")}</small></span>
              </div>
              <div className="weekly-chart" aria-label={t("Tasks created over the last 7 days")}>
                {weeklyActivity.map((day) => (
                  <div className="weekly-chart-day" key={day.dateKey}>
                    <strong>{day.count}</strong>
                    <div className="weekly-bar-track"><div className="weekly-bar" style={{ height: `${day.count === 0 ? 4 : Math.max((day.count / weeklyMax) * 100, 8)}%` }} /></div>
                    <span>{day.label}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </>
      )}

      <div className="tasks-section">
        <div className="section-heading">
          <div><h2>{currentPage.title}</h2><p>{currentPage.description}</p></div>
          <div className="tasks-heading-actions">
            {activePage === "Home" && (
              <div className="view-toggle">
                <button type="button" className={viewMode === "List" ? "active" : ""} onClick={() => setViewMode("List")}>☰ {t("List")}</button>
                <button type="button" className={viewMode === "Calendar" ? "active" : ""} onClick={() => setViewMode("Calendar")}>▦ {t("Calendar")}</button>
              </div>
            )}
            {activePage === "Home" && <button type="button" onClick={onOpenForm}>+ {t("Add Task")}</button>}
          </div>
        </div>

        {showFilters && (
          <div className="filters-container">
            {showStatusFilter && (
              <div className="filter-group">
                <label htmlFor="status-filter">{t("Status")}</label>
                <select id="status-filter" value={statusFilter} onChange={(e) => onStatusFilterChange(e.target.value)}>
                  <option value="All">{t("All Tasks")}</option><option value="In Progress">{t("In Progress")}</option><option value="Completed">{t("Completed")}</option>
                </select>
              </div>
            )}
            <div className="filter-group">
              <label htmlFor="priority-filter">{t("Priority")}</label>
              <select id="priority-filter" value={priorityFilter} onChange={(e) => onPriorityFilterChange(e.target.value)}>
                <option value="All">{t("All Priorities")}</option><option value="High">{t("High")}</option><option value="Medium">{t("Medium")}</option><option value="Low">{t("Low")}</option>
              </select>
            </div>
            {activePage === "Home" && (
              <div className="filter-group">
                <label htmlFor="sort-filter">{t("Sort By")}</label>
                <select id="sort-filter" value={sortFilter} onChange={(e) => onSortFilterChange(e.target.value)}>
                  <option value="Default">{t("Default")}</option><option value="Due Date">{t("Due Date")}</option><option value="Priority">{t("Priority")}</option><option value="Newest">{t("Newest First")}</option>
                </select>
              </div>
            )}
            <button type="button" className="reset-filters-button" onClick={() => {
              onStatusFilterChange("All"); onPriorityFilterChange("All"); onSortFilterChange("Default");
            }}>{t("Reset Filters")}</button>
          </div>
        )}

        {activePage === "Home" && viewMode === "Calendar" ? (
          <CalendarView tasks={pageTasks} onEditTask={onEditTask} onDeleteTask={onDeleteTask} onToggleTask={onToggleTask} t={t} language={language} />
        ) : activePage === "History" ? (
          historyTasks.length === 0 ? (
            <div className="empty-tasks"><div className="empty-icon">◷</div><h3>{t("Your history is empty")}</h3><p>{t("Tasks you delete from your workspace will appear here.")}</p></div>
          ) : (
            <div className="task-list">
              {historyTasks.map((task) => (
                <div className={`task-row ${task.completed ? "completed" : ""}`} key={task.id}>
                  <div className="task-row-main">
                    <h3>{task.title}</h3>
                    {task.description && <p>{task.description}</p>}
                    <span className={`priority ${(task.priority || "medium").toLowerCase()}`}>{t(task.priority || "Medium")}</span>
                    <span className="completed-label">{task.completed ? "Completed before deletion" : "Deleted from workspace"}</span>
                    <p className="history-date">{t("Deleted:")} {task.deletedAt ? new Date(task.deletedAt).toLocaleString(language === "ar" ? "ar" : "en-US") : t("Previously")}</p>
                  </div>
                  <div className="task-actions">
                    <button type="button" className="task-action-button restore-button" onClick={() => onRestoreHistoryTask(task.id)} title={t("Restore to Home")} aria-label={t("Restore to Home")}>↶</button>
                    <button type="button" className="task-action-button delete-button" onClick={() => permanentlyDelete(task.id)} title={t("Delete permanently")} aria-label={t("Delete permanently")}>🗑</button>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : pageTasks.length === 0 ? (
          <div className="empty-tasks">
            <div className="empty-icon">☑</div>
            {activePage === "Completed" ? <><h3>{t("No completed tasks yet")}</h3><p>{t("Completed tasks will appear here.")}</p></>
              : activePage === "Upcoming" ? <><h3>{t("No upcoming tasks")}</h3><p>{t("You don't have any upcoming tasks right now.")}</p></>
              : tasks.length === 0 ? <><h3>{t("Your tasks will appear here")}</h3><p>{t("Start by adding your first task.")}</p></>
              : <><h3>{t("No matching tasks found")}</h3><p>{t("Try changing your search or filters.")}</p></>}
          </div>
        ) : (
          <div className="task-list">
            {pageTasks.map((task) => (
              <div className={`task-row ${task.completed ? "completed" : ""}`} key={task.id}>
                <div className="task-row-main">
                  <h3>{task.title}</h3>
                  {task.description && <p>{task.description}</p>}
                  <span className={`priority ${(task.priority || "medium").toLowerCase()}`}>{t(task.priority || "Medium")}</span>
                  {task.completed && <span className="completed-label">{t("Completed")}</span>}
                </div>
                <div className="task-actions">
                  <button type="button" className="task-action-button edit-button" onClick={() => onEditTask(task)} title={t("Edit task")} aria-label={t("Edit task")}>✎</button>
                  <button type="button" className="task-action-button complete-button" onClick={() => onToggleTask(task.id)} title={task.completed ? t("Mark as incomplete") : t("Mark as completed")} aria-label={task.completed ? t("Mark as incomplete") : t("Mark as completed")}>{task.completed ? "↩" : "✓"}</button>
                  <button type="button" className="task-action-button delete-button" onClick={() => onDeleteTask(task.id)} title={t("Move to History")} aria-label={t("Move to History")}>🗑</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
