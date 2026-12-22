import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth.jsx";
import Message from "../components/Message.jsx";

const ERRORS = {
  "Invalid email or password": "E-mail ou mot de passe incorrect.",
  "Email is already registered": "Cet e-mail a déjà un compte.",
  "Invalid email": "Adresse e-mail invalide.",
  "Password must be at least 6 characters": "Le mot de passe doit contenir au moins 6 caractères.",
};

// Demo accounts created by the server's seed (same password for all).
const DEMO = [
  { name: "Sami", email: "sami@garage.tn", role: "Admin" },
  { name: "Amira", email: "amira@garage.tn", role: "Vendeuse" },
  { name: "Youssef", email: "youssef@garage.tn", role: "Vendeur" },
];
const DEMO_PASSWORD = "password123";

// Used for both /login and /register.
function AuthPage({ mode }) {
  const isRegister = mode === "register";
  const { user, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || "/my-cars";

  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const update = (key) => (event) => setForm({ ...form, [key]: event.target.value });

  if (user) return <Navigate to={from} replace />;

  async function submit(email, password, name) {
    setError("");
    setSending(true);
    try {
      if (isRegister) await register(name, email, password);
      else await login(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(ERRORS[err.message] || err.message);
    } finally {
      setSending(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    submit(form.email, form.password, form.name);
  }

  return (
    <div className="auth-page">
      <div className="auth-shell">
        <aside className="auth-side">
          <span className="brand-mark">G</span>
          <h2>Garage<b>.tn</b></h2>
          <p>Achetez et vendez des voitures d'occasion en toute confiance.</p>
          <ul>
            <li>🚗 Publiez vos voitures en quelques minutes</li>
            <li>🔒 Vous seul pouvez modifier vos annonces</li>
            <li>📋 Retrouvez toutes vos voitures dans « Mes voitures »</li>
          </ul>
        </aside>

        <section className="auth-main">
          <div className="auth-tabs" role="tablist">
            <Link to="/login" state={location.state} role="tab" aria-selected={!isRegister} className={!isRegister ? "active" : ""}>Connexion</Link>
            <Link to="/register" state={location.state} role="tab" aria-selected={isRegister} className={isRegister ? "active" : ""}>Inscription</Link>
          </div>

          <h1>{isRegister ? "Créer un compte" : "Bon retour 👋"}</h1>
          <p className="muted auth-sub">
            {isRegister ? "Inscrivez-vous pour publier et gérer vos voitures." : "Connectez-vous pour gérer vos voitures."}
          </p>

          {error && <Message>{error}</Message>}

          <form className="auth-form" onSubmit={handleSubmit}>
            {isRegister && (
              <label>Nom
                <input value={form.name} onChange={update("name")} autoComplete="name" placeholder="Votre nom" required />
              </label>
            )}
            <label>E-mail
              <input type="email" value={form.email} onChange={update("email")} autoComplete="email" placeholder="vous@exemple.com" required />
            </label>
            <label>Mot de passe
              <span className="password-field">
                <input
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={update("password")}
                  autoComplete={isRegister ? "new-password" : "current-password"}
                  placeholder={isRegister ? "6 caractères minimum" : "Votre mot de passe"}
                  minLength={isRegister ? 6 : undefined}
                  required
                />
                <button type="button" className="link-button" onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? "Cacher" : "Afficher"}
                </button>
              </span>
            </label>
            <button type="submit" className="btn btn-primary auth-submit" disabled={sending}>
              {sending ? "Patientez…" : isRegister ? "Créer mon compte" : "Se connecter"}
            </button>
          </form>

          {!isRegister && (
            <div className="auth-demo">
              <p className="muted">Comptes de démonstration · mot de passe <code>{DEMO_PASSWORD}</code></p>
              <div className="auth-demo-list">
                {DEMO.map((account) => (
                  <button
                    type="button"
                    key={account.email}
                    className="auth-demo-btn"
                    disabled={sending}
                    onClick={() => submit(account.email, DEMO_PASSWORD)}
                  >
                    <span className="auth-avatar">{account.name.charAt(0)}</span>
                    <span><b>{account.name}</b><small>{account.role}</small></span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default AuthPage;
