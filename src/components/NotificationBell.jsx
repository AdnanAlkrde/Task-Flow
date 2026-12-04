import { useEffect, useRef, useState } from "react";

function getNotifications(tasks, t) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return tasks
    .filter((task) => task.dueDate && !task.completed)
    .map((task) => {
      const [year, month, day] = task.dueDate.split("-").map(Number);
      const dueDate = new Date(year, month - 1, day);
      dueDate.setHours(0, 0, 0, 0);

      const difference = Math.round((dueDate - today) / (1000 * 60 * 60 * 24));

      if (difference < 0) {
        return {
          id: `overdue-${task.id}`,
          title: task.title,
          message: t("This task is overdue"),
          type: "overdue",
          date: task.dueDate,
        };
      }

      if (difference === 0) {
        return {
          id: `today-${task.id}`,
          title: task.title,
          message: t("This task is due today"),
          type: "today",
          date: task.dueDate,
        };
      }

      if (difference <= 3) {
        return {
          id: `upcoming-${task.id}`,
          title: task.title,
          message: t("Due in") + ` ${difference} ` + t("day(s)"),
          type: "upcoming",
          date: task.dueDate,
        };
      }

      return null;
    })
    .filter(Boolean)
    .sort((a, b) => a.date.localeCompare(b.date));
}

function NotificationBell({ tasks, notificationsEnabled = true, t = (value) => value }) {
  const [isOpen, setIsOpen] = useState(false);
  const notificationRef = useRef(null);

  const [readNotifications, setReadNotifications] = useState(() => {
    try {
      const saved = localStorage.getItem("taskflow-read-notifications");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [browserPermission, setBrowserPermission] = useState(() => {
    return "Notification" in window ? Notification.permission : "unsupported";
  });

  const notifications = getNotifications(tasks, t);

  const unreadCount = notifications.filter(
    (notification) => !readNotifications.includes(notification.id),
  ).length;

  useEffect(() => {
    localStorage.setItem(
      "taskflow-read-notifications",
      JSON.stringify(readNotifications),
    );
  }, [readNotifications]);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Send browser notifications
  useEffect(() => {
    if (!notificationsEnabled || browserPermission !== "granted") return;

    let sentNotifications;

    try {
      sentNotifications = JSON.parse(
        localStorage.getItem("taskflow-sent-notifications") || "[]",
      );
    } catch {
      sentNotifications = [];
    }

    const updatedSentNotifications = [...sentNotifications];

    notifications.forEach((notification) => {
      if (updatedSentNotifications.includes(notification.id)) return;

      new Notification(`TaskFlow: ${notification.title}`, {
        body: notification.message,
        tag: notification.id,
      });

      updatedSentNotifications.push(notification.id);
    });

    localStorage.setItem(
      "taskflow-sent-notifications",
      JSON.stringify(updatedSentNotifications),
    );
  }, [notifications, browserPermission, notificationsEnabled]);

  async function enableBrowserNotifications() {
    if (!("Notification" in window)) {
      alert(t("Your browser does not support notifications."));
      return;
    }

    if (Notification.permission === "granted") {
      setBrowserPermission("granted");
      return;
    }

    if (Notification.permission === "denied") {
      setBrowserPermission("denied");
      return;
    }

    const permission = await Notification.requestPermission();
    setBrowserPermission(permission);
  }

  function markAsRead(notificationId) {
    setReadNotifications((prev) =>
      prev.includes(notificationId) ? prev : [...prev, notificationId],
    );
  }

  function markAllAsRead() {
    setReadNotifications((prev) => [
      ...new Set([
        ...prev,
        ...notifications.map((notification) => notification.id),
      ]),
    ]);
  }

  return (
    <div className="notification-wrapper" ref={notificationRef}>
      <button
        type="button"
        className="notification-button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={t("Notifications")}
        aria-expanded={isOpen}
      >
        ♧
        {unreadCount > 0 && (
          <span className="notification-count">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="notification-dropdown">
          <div className="notification-header">
            <div>
              <h3>{t("Notifications")}</h3>
              <p>{unreadCount} {t("unread")}</p>
            </div>

            {unreadCount > 0 && (
              <button type="button" onClick={markAllAsRead}>
                {t("Mark all read")}
              </button>
            )}
          </div>

          {/* Browser notification permission */}
          <div className="browser-notification-settings">
            {browserPermission === "default" && (
              <button type="button" onClick={enableBrowserNotifications}>
                {t("Enable browser notifications")}
              </button>
            )}

            {browserPermission === "granted" && (
              <p>{t("✓ Browser notifications are enabled")}</p>
            )}

            {browserPermission === "denied" && (
              <p>
                {t("Browser notifications are blocked. Allow them in browser settings.")}
              </p>
            )}

            {browserPermission === "unsupported" && (
              <p>{t("Your browser does not support notifications.")}</p>
            )}
          </div>

          {notifications.length === 0 ? (
            <div className="notification-empty">
              <span>✓</span>
              <p>{t("You're all caught up!")}</p>
              <small>{t("No upcoming task reminders.")}</small>
            </div>
          ) : (
            <div className="notification-list">
              {notifications.map((notification) => {
                const isRead = readNotifications.includes(notification.id);

                return (
                  <button
                    type="button"
                    key={notification.id}
                    className={`notification-item ${notification.type} ${
                      isRead ? "read" : "unread"
                    }`}
                    onClick={() => markAsRead(notification.id)}
                  >
                    <span className="notification-indicator">
                      {notification.type === "overdue"
                        ? "!"
                        : notification.type === "today"
                          ? "●"
                          : "◷"}
                    </span>

                    <span className="notification-content">
                      <strong>{notification.title}</strong>
                      <small>{notification.message}</small>
                    </span>

                    {!isRead && <span className="unread-dot" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default NotificationBell;
