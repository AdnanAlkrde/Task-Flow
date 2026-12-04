
import { useState } from 'react'

function CalendarView({
  tasks,
  onEditTask,
  onDeleteTask,
  onToggleTask, t = (value) => value, language = "en"
}) {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [calendarMode, setCalendarMode] = useState('Month')

  // Convert date to YYYY-MM-DD using local date
  function getDateKey(date) {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')

    return `${year}-${month}-${day}`
  }

  // Get Monday of the selected week
  function getWeekStart(date) {
    const result = new Date(date)
    const day = result.getDay()
    const difference = day === 0 ? -6 : 1 - day

    result.setDate(result.getDate() + difference)
    result.setHours(0, 0, 0, 0)

    return result
  }

  // Get dates displayed in the calendar
  function getCalendarDays() {
    if (calendarMode === 'Week') {
      const start = getWeekStart(selectedDate)

      return Array.from({ length: 7 }, (_, index) => {
        const date = new Date(start)
        date.setDate(start.getDate() + index)
        return date
      })
    }

    const year = currentDate.getFullYear()
    const month = currentDate.getMonth()

    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)

    const start = new Date(firstDay)
    const startOffset = firstDay.getDay() === 0
      ? 6
      : firstDay.getDay() - 1

    start.setDate(firstDay.getDate() - startOffset)

    const end = new Date(lastDay)
    const endOffset = lastDay.getDay() === 0
      ? 0
      : 7 - lastDay.getDay()

    end.setDate(lastDay.getDate() + endOffset)

    const days = []
    const date = new Date(start)

    while (date <= end) {
      days.push(new Date(date))
      date.setDate(date.getDate() + 1)
    }

    return days
  }

  const calendarDays = getCalendarDays()

  // Navigate between months or weeks
  function goToPrevious() {
    if (calendarMode === 'Month') {
      setCurrentDate((prev) =>
        new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
      )
    } else {
      setSelectedDate((prev) => {
        const next = new Date(prev)
        next.setDate(next.getDate() - 7)
        setCurrentDate(next)
        return next
      })
    }
  }

  function goToNext() {
    if (calendarMode === 'Month') {
      setCurrentDate((prev) =>
        new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
      )
    } else {
      setSelectedDate((prev) => {
        const next = new Date(prev)
        next.setDate(next.getDate() + 7)
        setCurrentDate(next)
        return next
      })
    }
  }

  function goToToday() {
    const today = new Date()
    setCurrentDate(today)
    setSelectedDate(today)
  }

  // Change calendar mode
  function changeMode(mode) {
    setCalendarMode(mode)
    setCurrentDate(selectedDate)
  }

  // Tasks for selected day
  const selectedDateKey = getDateKey(selectedDate)

  const selectedTasks = tasks.filter(
    (task) => task.dueDate === selectedDateKey
  )

  // Calendar title
  const calendarTitle = calendarMode === 'Month'
    ? currentDate.toLocaleDateString(language === 'ar' ? 'ar' : 'en-US', {
        month: 'long',
        year: 'numeric'
      })
    : (() => {
        const start = getWeekStart(selectedDate)
        const end = new Date(start)
        end.setDate(start.getDate() + 6)

        const startText = start.toLocaleDateString(language === 'ar' ? 'ar' : 'en-US', {
          month: 'short',
          day: 'numeric'
        })

        const endText = end.toLocaleDateString(language === 'ar' ? 'ar' : 'en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric'
        })

        return `${startText} - ${endText}`
      })()

  return (
    <div className="calendar-container">

      {/* Calendar Header */}
      <div className="calendar-header">

        <div className="calendar-navigation">
          <button
            type="button"
            onClick={goToPrevious}
            aria-label={t("Previous period")}
          >
            ‹
          </button>

          <h3>{calendarTitle}</h3>

          <button
            type="button"
            onClick={goToNext}
            aria-label={t("Next period")}
          >
            ›
          </button>

          <button
            type="button"
            className="calendar-today-button"
            onClick={goToToday}
          >
            Today
          </button>
        </div>

        <div className="calendar-mode-buttons">
          <button
            type="button"
            className={calendarMode === 'Month' ? 'active' : ''}
            onClick={() => changeMode('Month')}
          >
            Month
          </button>

          <button
            type="button"
            className={calendarMode === 'Week' ? 'active' : ''}
            onClick={() => changeMode('Week')}
          >
            Week
          </button>
        </div>

      </div>

      {/* Weekday Names */}
      <div className="calendar-grid">

        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
          <div className="calendar-weekday" key={day}>
            {t(day)}
          </div>
        ))}

        {/* Calendar Days */}
        {calendarDays.map((date) => {
          const dateKey = getDateKey(date)

          const dayTasks = tasks.filter(
            (task) => task.dueDate === dateKey
          )

          const isToday = dateKey === getDateKey(new Date())
          const isSelected = dateKey === selectedDateKey

          const isCurrentMonth =
            date.getMonth() === currentDate.getMonth()

          return (
            <button
              type="button"
              key={dateKey}
              className={`calendar-day
                ${isToday ? 'today' : ''}
                ${isSelected ? 'selected' : ''}
                ${calendarMode === 'Month' && !isCurrentMonth ? 'other-month' : ''}
              `}
              onClick={() => {
                setSelectedDate(date)
                setCurrentDate(date)
              }}
            >
              <span className="calendar-day-number">
                {date.getDate()}
              </span>

              <div className="calendar-day-tasks">
                {dayTasks.slice(0, 2).map((task) => (
                  <span
                    key={task.id}
                    className={`calendar-task-dot ${
                      task.completed ? 'done' : (task.priority || 'medium').toLowerCase()
                    }`}
                  >
                    {task.title}
                  </span>
                ))}

                {dayTasks.length > 2 && (
                  <span className="calendar-more">
                    +{dayTasks.length - 2} {t("more")}
                  </span>
                )}
              </div>
            </button>
          )
        })}

      </div>

      {/* Selected Day Tasks */}
      <div className="calendar-selected-tasks">

        <div className="calendar-selected-heading">
          <div>
            <h3>
              {selectedDate.toLocaleDateString(language === 'ar' ? 'ar' : 'en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric'
              })}
            </h3>

            <p>{selectedTasks.length} {t("task(s) scheduled")}</p>
          </div>
        </div>

        {selectedTasks.length === 0 ? (
          <div className="calendar-empty">
            <span>📅</span>
            <p>{t("No tasks scheduled for this day.")}</p>
          </div>
        ) : (
          <div className="calendar-task-list">

            {selectedTasks.map((task) => (
              <div
                className={`calendar-task-item ${
                  task.completed ? 'completed' : ''
                }`}
                key={task.id}
              >

                <div className="calendar-task-info">
                  <h4>{task.title}</h4>

                  {task.description && (
                    <p>{task.description}</p>
                  )}

                  <span className={`priority ${
                    (task.priority || 'medium').toLowerCase()
                  }`}>
                    {t(task.priority || 'Medium')}
                  </span>

                  {task.completed && (
                    <span className="completed-label">
                      {t("Completed")}
                    </span>
                  )}
                </div>

                <div className="task-actions">

                  <button
                    type="button"
                    className="task-action-button edit-button"
                    onClick={() => onEditTask(task)}
                    title={t("Edit task")}
                    aria-label={t("Edit task")}
                  >
                    ✎
                  </button>

                  <button
                    type="button"
                    className="task-action-button complete-button"
                    onClick={() => onToggleTask(task.id)}
                    title={task.completed ? t('Mark as incomplete') : t('Mark as completed')}
                    aria-label={task.completed ? t('Mark as incomplete') : t('Mark as completed')}
                  >
                    {task.completed ? '↩' : '✓'}
                  </button>

                  <button
                    type="button"
                    className="task-action-button delete-button"
                    onClick={() => onDeleteTask(task.id)}
                    title={t("Delete task")}
                    aria-label={t("Delete task")}
                  >
                    🗑
                  </button>

                </div>

              </div>
            ))}

          </div>
        )}

      </div>

    </div>
  )
}

export default CalendarView
