"use client";

import { use, useCallback, useEffect, useState } from "react";
import { BotForm, EMPTY_PROFILE } from "@/components/BotForm";
import type { Bot, BotProfile, Lead } from "@/lib/types";

type AdminBot = Omit<Bot, "adminKey">;

function readKey(id: string): string | null {
  const fromHash = new URLSearchParams(window.location.hash.slice(1)).get("key");
  try {
    if (fromHash) localStorage.setItem(`bizbot-key-${id}`, fromHash);
    return fromHash ?? localStorage.getItem(`bizbot-key-${id}`);
  } catch {
    return fromHash;
  }
}

export default function DashboardPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [key, setKey] = useState<string | null>(null);
  const [bot, setBot] = useState<AdminBot | null>(null);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [origin, setOrigin] = useState("");

  const load = useCallback(async (adminKey: string) => {
    const headers = { "x-admin-key": adminKey };
    const [botRes, leadsRes] = await Promise.all([
      fetch(`/api/bots/${id}`, { headers }),
      fetch(`/api/bots/${id}/leads`, { headers }),
    ]);
    if (!leadsRes.ok) {
      setError("Lien d'administration invalide. Utilisez le lien reçu à la création de l'assistant.");
      return;
    }
    setBot(await botRes.json());
    setLeads(await leadsRes.json());
  }, [id]);

  useEffect(() => {
    setOrigin(window.location.origin);
    const k = readKey(id);
    setKey(k);
    if (k) load(k);
    else setError("Lien d'administration manquant. Utilisez le lien reçu à la création de l'assistant.");
  }, [id, load]);

  async function save(profile: BotProfile) {
    const res = await fetch(`/api/bots/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", "x-admin-key": key ?? "" },
      body: JSON.stringify(profile),
    });
    const data = await res.json();
    if (!res.ok) return data.error ?? "Erreur lors de l'enregistrement.";
    setBot(data);
    return null;
  }

  if (error) return <main className="container" style={{ padding: 40 }}><p className="error">{error}</p></main>;
  if (!bot) return <main className="container" style={{ padding: 40 }}><p className="hint">Chargement…</p></main>;

  const { id: _id, monthlyLimit, usageMonth, usageCount, createdAt, ...profile } = bot;
  const embedCode = `<script src="${origin}/widget.js" data-bot="${id}" async></script>`;
  const adminLink = `${origin}/dashboard/${id}#key=${key}`;
  const thisMonth = new Date().toISOString().slice(0, 7);

  return (
    <main className="container" style={{ padding: "32px 16px 80px" }}>
      <h1 style={{ marginBottom: 4 }}>{bot.name}</h1>
      <p className="hint" style={{ marginTop: 0 }}>
        Messages ce mois-ci : {usageMonth === thisMonth ? usageCount : 0} / {monthlyLimit}
      </p>

      <div className="card" style={{ borderColor: "#f0b400", marginBottom: 24 }}>
        <strong>Gardez ce lien privé : il donne accès à l'administration de votre assistant.</strong>
        <pre className="code">{adminLink}</pre>
      </div>

      <div style={{ display: "grid", gap: 24, gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))" }}>
        <section>
          <h2>1. Testez votre assistant</h2>
          <iframe
            src={`/embed/${id}`}
            title="Aperçu de l'assistant"
            style={{ width: "100%", height: 520, border: "1px solid var(--border)", borderRadius: 12 }}
          />
        </section>
        <section>
          <h2>2. Ajoutez-le à votre site</h2>
          <p>Copiez cette ligne juste avant <code>&lt;/body&gt;</code> sur votre site (WordPress, Wix, Shopify, HTML…) :</p>
          <pre className="code">{embedCode}</pre>
          <button className="btn btn-secondary" onClick={() => navigator.clipboard.writeText(embedCode)}>Copier le code</button>
          <p className="hint">Pas de site ? Partagez directement ce lien (WhatsApp, Instagram, Facebook) :</p>
          <pre className="code">{`${origin}/embed/${id}`}</pre>
        </section>
      </div>

      <section style={{ marginTop: 40 }}>
        <h2>Contacts récupérés ({leads.length})</h2>
        {leads.length === 0 ? (
          <p className="hint">Les demandes de réservation, commande ou devis apparaîtront ici.</p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table>
              <thead><tr><th>Date</th><th>Nom</th><th>Contact</th><th>Demande</th></tr></thead>
              <tbody>
                {leads.map((l) => (
                  <tr key={l.id}>
                    <td>{new Date(l.createdAt).toLocaleString("fr-FR")}</td>
                    <td>{l.name}</td>
                    <td>{l.contact}</td>
                    <td>{l.request}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <button className="btn btn-secondary" style={{ marginTop: 12 }} onClick={() => key && load(key)}>Actualiser</button>
      </section>

      <section style={{ marginTop: 40, maxWidth: 720 }}>
        <h2>Informations de l'assistant</h2>
        <BotForm initial={{ ...EMPTY_PROFILE, ...profile }} submitLabel="Enregistrer" onSubmit={save} />
      </section>
    </main>
  );
}
