import { useRef, useState } from "react";

function Settings({ theme, onThemeChange, notificationsEnabled, onNotificationsChange, displayName, onDisplayNameChange, tasks, historyTasks, onImportData, currentUser, onLogout, language, onLanguageChange, t = (value) => value }) {
  const [nameDraft, setNameDraft] = useState(displayName);
  const [nameMessage, setNameMessage] = useState("");
  const fileInputRef = useRef(null);

  function saveProfile(event) {
    event.preventDefault();
    const cleanedName = nameDraft.trim();
    if (!cleanedName) { setNameMessage(t("Please enter a name before saving.")); return; }
    onDisplayNameChange(cleanedName);
    setNameMessage(t("Profile name saved successfully."));
  }
  function exportData() {
    const backup = { app: "TaskFlow", exportedAt: new Date().toISOString(), tasks, historyTasks };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a"); link.href = url;
    link.download = `taskflow-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click(); URL.revokeObjectURL(url);
  }
  async function importData(event) {
    const file = event.target.files?.[0]; if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (!Array.isArray(parsed.tasks) || !Array.isArray(parsed.historyTasks)) throw new Error("Invalid backup format");
      if (window.confirm("Import this backup? Your current tasks and history will be replaced.")) {
        onImportData(parsed); window.alert("Your TaskFlow backup has been imported successfully.");
      }
    } catch { window.alert("This file is not a valid TaskFlow backup."); }
    finally { event.target.value = ""; }
  }

  return (
    <div className="settings-page">
      <div className="settings-intro"><div className="settings-intro-icon">⚙</div><div><h1>{t("Customize your workspace")}</h1><p>{t("Manage your preferences and keep TaskFlow working the way you like.")}</p></div></div>

      <section className="settings-card">
        <div className="settings-card-heading"><div className="settings-card-icon appearance-icon">◐</div><div><h2>{t("Appearance")}</h2><p>{t("Choose how TaskFlow looks on your device.")}</p></div></div>
        <div className="theme-options">
          <button type="button" className={`theme-option ${theme === "light" ? "selected" : ""}`} onClick={() => onThemeChange("light")}><span className="theme-preview light-preview"><i /><i /><i /></span><span><strong>{t("Light Mode")}</strong><small>{t("Clean and bright")}</small></span><span className="theme-radio">{theme === "light" ? "●" : "○"}</span></button>
          <button type="button" className={`theme-option ${theme === "dark" ? "selected" : ""}`} onClick={() => onThemeChange("dark")}><span className="theme-preview dark-preview"><i /><i /><i /></span><span><strong>{t("Dark Mode")}</strong><small>{t("Easy on the eyes")}</small></span><span className="theme-radio">{theme === "dark" ? "●" : "○"}</span></button>
        </div>
      </section>

      <section className="settings-card">
        <div className="settings-card-heading"><div className="settings-card-icon notification-icon">♧</div><div><h2>{t("Notifications")}</h2><p>{t("Control automatic browser reminders for your tasks.")}</p></div></div>
        <div className="settings-setting-row"><div><strong>{t("Browser notifications")}</strong><p>{t("Get reminders for overdue tasks, tasks due today, and upcoming deadlines.")}</p></div><button type="button" role="switch" aria-checked={notificationsEnabled} className={`settings-switch ${notificationsEnabled ? "enabled" : ""}`} onClick={() => onNotificationsChange(!notificationsEnabled)}><span /></button></div>
        <p className="settings-note">{t("This setting controls browser pop-up reminders. Your in-app notification list will remain available.")}</p>
      </section>

      <section className="settings-card">
        <div className="settings-card-heading"><div className="settings-card-icon profile-icon">♙</div><div><h2>{t("Profile")}</h2><p>{t("Personalize the name displayed in your workspace.")}</p></div></div>
        <form className="settings-profile-form" onSubmit={saveProfile}><label htmlFor="profile-name">{t("Display name")}</label><div className="settings-profile-controls"><input id="profile-name" type="text" maxLength="40" value={nameDraft} onChange={(event) => { setNameDraft(event.target.value); setNameMessage(""); }} placeholder={t("Enter your name")} /><button type="submit" className="settings-primary-button">{t("Save Changes")}</button></div>{nameMessage && <p className="settings-feedback">{nameMessage}</p>}</form>
      </section>

      <section className="settings-card">
        <div className="settings-card-heading"><div className="settings-card-icon data-icon">🌐</div><div><h2>{t("Language")}</h2><p>{t("Choose your preferred app language.")}</p></div></div>
        <div className="settings-language-row"><label htmlFor="app-language">{t("Language")}</label><select id="app-language" value={language} onChange={(event) => onLanguageChange(event.target.value)}><option value="en">🇬🇧 {t("English")}</option><option value="ar">🇸🇦 {t("Arabic")}</option></select></div>
      </section>

      <section className="settings-card">
        <div className="settings-card-heading"><div className="settings-card-icon data-icon">⇅</div><div><h2>{t("Data Management")}</h2><p>{t("Keep a backup of your tasks and history.")}</p></div></div>
        <div className="settings-data-summary"><div><strong>{tasks.length}</strong><span>{t("Active tasks")}</span></div><div><strong>{historyTasks.length}</strong><span>{t("History tasks")}</span></div></div>
        <div className="settings-data-actions"><button type="button" className="settings-primary-button" onClick={exportData}>↓ {t("Export Backup")}</button><button type="button" className="settings-secondary-button" onClick={() => fileInputRef.current?.click()}>↑ {t("Import Backup")}</button><input ref={fileInputRef} type="file" accept="application/json,.json" onChange={importData} hidden /></div>
        <p className="settings-note">{t("Importing a backup replaces the tasks and history currently saved on this device.")}</p>
      </section>

      <section className="settings-card">
        <div className="settings-card-heading"><div className="settings-card-icon profile-icon">♙</div><div><h2>{t("Account")}</h2><p>{t("Manage your signed-in account.")}</p></div></div>
        <div className="settings-account-email"><span>{t("Email address")}</span><strong>{currentUser?.email}</strong></div>
        <button type="button" className="settings-logout-button" onClick={onLogout}>↪ {t("Sign Out")}</button>
      </section>

      <section className="settings-card settings-support-card">
        <div className="settings-card-heading"><div className="settings-card-icon notification-icon">✆</div><div><h2>{t("Technical Support")}</h2><p>{t("Need help? Contact us on WhatsApp")}</p></div></div>
        <a className="settings-whatsapp-button" href="https://wa.me/963951482151" target="_blank" rel="noreferrer">☏ {t("Contact us on WhatsApp")}</a>
      </section>
    </div>
  );
}
export default Settings;
