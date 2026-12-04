
import { useState } from 'react'

function TaskForm({ onAddTask, onUpdateTask, onClose, task, t = (value) => value }) {
  const [title, setTitle] = useState(task?.title || '')
  const [description, setDescription] = useState(task?.description || '')
  const [priority, setPriority] = useState(task?.priority || 'Medium')
  const [dueDate, setDueDate] = useState(task?.dueDate || '')

  function handleSubmit(e) {
    e.preventDefault()

    if (!title.trim()) {
      return
    }

    if (task) {
      const updatedTask = {
        ...task,
        title: title.trim(),
        description: description.trim(),
        priority,
        dueDate
      }

      onUpdateTask(updatedTask)
    } else {
      const newTask = {
        id: crypto.randomUUID(),
        title: title.trim(),
        description: description.trim(),
        priority,
        dueDate,
        completed: false,
        createdAt: new Date().toISOString()
      }

      onAddTask(newTask)
    }

    onClose()
  }

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <div className="form-group">
        <label>{t("Task Title")}</label>
        <input
          type="text"
          placeholder={t("Enter task title...")}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
      </div>

      <div className="form-group">
        <label>{t("Description")}</label>
        <textarea
          placeholder={t("Enter task description...")}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows="3"
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>{t("Priority")}</label>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >
            <option value="High">{t("High")}</option>
            <option value="Medium">{t("Medium")}</option>
            <option value="Low">{t("Low")}</option>
          </select>
        </div>

        <div className="form-group">
          <label>{t("Due Date")}</label>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />
        </div>
      </div>

      <div className="form-actions">
        <button type="submit" className="submit-task-button">
          {task ? t('Save Changes') : t('Add Task')}
        </button>

        <button
          type="button"
          className="cancel-task-button"
          onClick={onClose}
        >
          {t("Cancel")}
        </button>
      </div>
    </form>
  )
}

export default TaskForm
