"use client";

import { useState } from "react";
import type { BotProfile } from "@/lib/types";

export const EMPTY_PROFILE: BotProfile = {
  name: "",
  businessType: "",
  description: "",
  hours: "",
  address: "",
  phone: "",
  offers: "",
  faq: "",
  tone: "chaleureux et professionnel",
  welcomeMessage: "Bonjour ! Comment puis-je vous aider ?",
  color: "#b0400f",
};

/** Fiche d'exemple : on essaie tout de suite, on personnalise après. */
export const EXAMPLE_PROFILE: BotProfile = {
  ...EMPTY_PROFILE,
  name: "Chez Fatou",
  businessType: "Restaurant africain",
  description: "Cuisine béninoise faite maison, sur place, à emporter ou en livraison.",
  hours: "Lundi à samedi : 11h à 22h\nDimanche : fermé",
  address: "Akpakpa, Cotonou",
  phone: "+229 01 00 00 00 00",
  offers: "Plat du jour : 3 500 FCFA\nJus de bissap : 500 FCFA\nLivraison à Cotonou : 1 000 FCFA",
  faq: "Acceptez-vous Mobile Money ? Oui, MTN et Moov.\nFaut-il réserver ? C'est conseillé le week-end.",
  welcomeMessage: "Bonjour et bienvenue Chez Fatou ! Que puis-je faire pour vous ?",
};

type FieldDef = { key: keyof BotProfile; label: string; hint?: string; multiline?: boolean; placeholder?: string };

const FIELDS: FieldDef[] = [
  { key: "name", label: "Nom de l'entreprise *", placeholder: "Chez Fatou" },
  { key: "businessType", label: "Type d'activité", placeholder: "Restaurant africain, salon de coiffure, garage…" },
  { key: "description", label: "Présentation", multiline: true, placeholder: "Ce que vous faites, ce qui vous distingue…" },
  { key: "hours", label: "Horaires", multiline: true, placeholder: "Lundi–samedi : 11h–22h\nDimanche : fermé" },
  { key: "address", label: "Adresse", placeholder: "12 rue des Lilas, Cotonou" },
  { key: "phone", label: "Téléphone / WhatsApp", placeholder: "+229 01 00 00 00 00" },
  {
    key: "offers",
    label: "Produits, services et prix",
    hint: "Plus c'est précis, meilleures sont les réponses.",
    multiline: true,
    placeholder: "Plat du jour : 3 500 FCFA\nLivraison : 1 000 FCFA dans un rayon de 5 km",
  },
  {
    key: "faq",
    label: "Questions fréquentes",
    hint: "Les questions que vos clients posent tout le temps, avec vos réponses.",
    multiline: true,
    placeholder: "Acceptez-vous Mobile Money ? Oui, MTN et Moov.\nFaut-il réserver ? Conseillé le week-end.",
  },
  { key: "tone", label: "Ton de l'assistant", placeholder: "chaleureux et professionnel" },
  { key: "welcomeMessage", label: "Message d'accueil" },
];

export function BotForm({
  initial,
  submitLabel,
  onSubmit,
}: {
  initial: BotProfile;
  submitLabel: string;
  onSubmit: (profile: BotProfile) => Promise<string | null>;
}) {
  const [profile, setProfile] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const set = (key: keyof BotProfile, value: string) => setProfile((p) => ({ ...p, [key]: value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    const error = await onSubmit(profile);
    setBusy(false);
    setMessage(error ? { ok: false, text: error } : { ok: true, text: "Enregistré." });
  }

  return (
    <form onSubmit={submit}>
      {FIELDS.map((f) => (
        <div key={f.key}>
          <label htmlFor={f.key}>
            {f.label} {f.hint && <span className="hint">{f.hint}</span>}
          </label>
          {f.multiline ? (
            <textarea id={f.key} value={profile[f.key]} placeholder={f.placeholder} onChange={(e) => set(f.key, e.target.value)} />
          ) : (
            <input id={f.key} value={profile[f.key]} placeholder={f.placeholder} onChange={(e) => set(f.key, e.target.value)} required={f.key === "name"} />
          )}
        </div>
      ))}
      <label htmlFor="color">Couleur du widget</label>
      <input id="color" type="color" value={profile.color} onChange={(e) => set("color", e.target.value)} />
      <div style={{ marginTop: 24, display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
        <button className="btn" disabled={busy}>{busy ? "Enregistrement…" : submitLabel}</button>
        {message && <span className={message.ok ? "success" : "error"}>{message.text}</span>}
      </div>
    </form>
  );
}
