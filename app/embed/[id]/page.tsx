"use client";

import { use, useEffect, useRef, useState } from "react";
import type { PublicBot } from "@/lib/types";

type Turn = { role: "user" | "assistant"; content: string };

export default function EmbedPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [bot, setBot] = useState<PublicBot | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch(`/api/bots/${id}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setBot)
      .catch(() => setNotFound(true));
  }, [id]);

  useEffect(() => endRef.current?.scrollIntoView({ behavior: "smooth" }), [turns, busy]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || busy) return;
    const next: Turn[] = [...turns, { role: "user", content: text }];
    setTurns(next);
    setInput("");
    setBusy(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ botId: id, messages: next }),
      });
      const data = await res.json();
      setTurns([...next, { role: "assistant", content: data.reply ?? data.error ?? "Une erreur est survenue." }]);
    } catch {
      setTurns([...next, { role: "assistant", content: "Connexion impossible. Réessayez." }]);
    } finally {
      setBusy(false);
    }
  }

  if (notFound) return <p style={{ padding: 16 }}>Assistant introuvable.</p>;
  if (!bot) return null;

  const bubble = (role: Turn["role"]): React.CSSProperties => ({
    maxWidth: "85%",
    padding: "10px 14px",
    borderRadius: 16,
    whiteSpace: "pre-wrap",
    alignSelf: role === "user" ? "flex-end" : "flex-start",
    background: role === "user" ? bot.color : "var(--bg-soft)",
    color: role === "user" ? "#fff" : "var(--text)",
    border: role === "user" ? "none" : "1px solid var(--border)",
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100dvh", background: "var(--bg)" }}>
      <header style={{ background: bot.color, color: "#fff", padding: "14px 16px", fontWeight: 600 }}>{bot.name}</header>
      <div style={{ flex: 1, overflowY: "auto", padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
        <div style={bubble("assistant")}>{bot.welcomeMessage}</div>
        {turns.map((t, i) => <div key={i} style={bubble(t.role)}>{t.content}</div>)}
        {busy && <div style={{ ...bubble("assistant"), color: "var(--muted)" }}>…</div>}
        <div ref={endRef} />
      </div>
      <form onSubmit={send} style={{ display: "flex", gap: 8, padding: 12, borderTop: "1px solid var(--border)" }}>
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Écrivez votre message…" maxLength={2000} aria-label="Votre message" />
        <button className="btn" style={{ background: bot.color, padding: "10px 16px" }} disabled={busy || !input.trim()}>Envoyer</button>
      </form>
      <div style={{ textAlign: "center", fontSize: 11, color: "var(--muted)", paddingBottom: 6 }}>Propulsé par BizBot IA</div>
    </div>
  );
}
