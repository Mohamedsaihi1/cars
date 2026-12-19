import { useState } from "react";
import { api } from "../api.js";
import Message from "../components/Message.jsx";

const EMPTY = { name: "", email: "", phone: "", subject: "", message: "" };

function ContactPage() {
  const [form, setForm] = useState(EMPTY);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const update = (key) => (event) => setForm({ ...form, [key]: event.target.value });

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSent(false);
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError("Nom, e-mail et message sont obligatoires.");
      return;
    }
    setSending(true);
    try {
      await api.post("/api/contacts", form);
      setSent(true);
      setForm(EMPTY);
    } catch (err) {
      setError(err.message === "Invalid email" ? "Adresse e-mail invalide." : err.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="container page">
      <div className="page-head">
        <div>
          <p className="eyebrow">CONTACT</p>
          <h1>Contactez-nous</h1>
          <p className="muted">Une question sur une voiture, un essai, une reprise ? Écrivez-nous, nous répondons sous 24 h.</p>
        </div>
      </div>

      <div className="contact-grid">
        <form className="car-form contact-form" onSubmit={handleSubmit} noValidate>
          <fieldset>
            <legend>Votre message</legend>
            {error && <Message>{error}</Message>}
            {sent && <Message type="success">Merci ! Votre message a bien été envoyé.</Message>}
            <div className="field-row">
              <label>Nom *<input value={form.name} onChange={update("name")} placeholder="Votre nom" /></label>
              <label>E-mail *<input type="email" value={form.email} onChange={update("email")} placeholder="vous@exemple.com" /></label>
            </div>
            <div className="field-row">
              <label>Téléphone<input value={form.phone} onChange={update("phone")} placeholder="+216 …" /></label>
              <label>Sujet<input value={form.subject} onChange={update("subject")} placeholder="Ex. Essai de la Golf 8" /></label>
            </div>
            <label>Message *<textarea rows={6} value={form.message} onChange={update("message")} placeholder="Votre message…" /></label>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={sending}>
                {sending ? "Envoi…" : "Envoyer le message"}
              </button>
            </div>
          </fieldset>
        </form>

        <aside className="contact-info">
          <div><span>📍</span><h3>Adresse</h3><p className="muted">Avenue Habib Bourguiba, Tunis</p></div>
          <div><span>📞</span><h3>Téléphone</h3><p className="muted">+216 71 000 000</p></div>
          <div><span>✉️</span><h3>E-mail</h3><p className="muted">contact@garage.tn</p></div>
          <div><span>🕘</span><h3>Horaires</h3><p className="muted">Lun – Sam · 9 h – 18 h</p></div>
        </aside>
      </div>
    </div>
  );
}

export default ContactPage;
