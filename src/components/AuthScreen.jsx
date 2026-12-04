import { useState } from "react";
import { translate } from "../translations";

async function hashPassword(password) {
  const bytes = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

function AuthScreen({ onLogin, language, onLanguageChange }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const t = (value) => translate(language, value);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password || (mode === "signup" && !name.trim())) return setError(t("Please fill in all fields."));
    if (!/^\S+@\S+\.\S+$/.test(cleanEmail)) return setError(t("Enter a valid email address."));
    if (password.length < 6) return setError(t("Password must be at least 6 characters."));

    try {
      const users = JSON.parse(localStorage.getItem("taskflow-users") || "[]");
      const existingUser = users.find((user) => user.email === cleanEmail);
      const passwordHash = await hashPassword(password);

      if (mode === "signup") {
        if (existingUser) return setError(t("An account with this email already exists."));
        if (password !== confirmPassword) return setError(t("Passwords do not match."));
        const user = { id: crypto.randomUUID(), name: name.trim(), email: cleanEmail, passwordHash };
        localStorage.setItem("taskflow-users", JSON.stringify([...users, user]));
        onLogin(user, true);
      } else {
        if (!existingUser) return setError(t("No account found with this email."));
        if (existingUser.passwordHash !== passwordHash) return setError(t("Incorrect password."));
        onLogin(existingUser, false);
      }
    } catch (err) {
      console.error(err);
      setError(t("Something went wrong. Please try again."));
    }
  }

  return (
    <main className="auth-screen">
      <div className="auth-language"><label htmlFor="auth-language">🌐</label><select id="auth-language" value={language} onChange={(e) => onLanguageChange(e.target.value)}><option value="en">English</option><option value="ar">العربية</option></select></div>
      <section className="auth-card">
        <div className="auth-brand"><div className="auth-logo">T</div><h1>TaskFlow</h1><p>{t("Organize your work. Achieve more.")}</p></div>
        <div className="auth-heading"><h2>{mode === "login" ? t("Welcome back") : t("Create your account")}</h2><p>{mode === "login" ? t("Sign in to TaskFlow") : t("Create your account")}</p></div>
        <form onSubmit={handleSubmit} className="auth-form">
          {mode === "signup" && <div className="auth-field"><label>{t("Full name")}</label><input value={name} onChange={(e) => setName(e.target.value)} placeholder={t("Full name")} autoComplete="name" /></div>}
          <div className="auth-field"><label>{t("Email")}</label><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" autoComplete="email" /></div>
          <div className="auth-field"><label>{t("Password")}</label><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" autoComplete={mode === "login" ? "current-password" : "new-password"} /></div>
          {mode === "signup" && <div className="auth-field"><label>{t("Confirm password")}</label><input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="••••••••" autoComplete="new-password" /></div>}
          {error && <p className="auth-error">{error}</p>}
          <button className="auth-submit" type="submit">{mode === "login" ? t("Sign In") : t("Create account")}</button>
        </form>
        <p className="auth-switch">{mode === "login" ? t("Don't have an account?") : t("Already have an account?")} <button type="button" onClick={() => { setMode(mode === "login" ? "signup" : "login"); setError(""); }}>{mode === "login" ? t("Sign Up") : t("Sign In")}</button></p>
        <p className="auth-demo-note">ⓘ {t("Your data is stored locally in this browser for this demo.")}</p>
      </section>
    </main>
  );
}
export default AuthScreen;
