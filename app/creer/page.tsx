"use client";

import { useRouter } from "next/navigation";
import { BotForm, EMPTY_PROFILE } from "@/components/BotForm";

export default function CreatePage() {
  const router = useRouter();

  async function create(profile: typeof EMPTY_PROFILE) {
    const res = await fetch("/api/bots", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profile),
    });
    const data = await res.json();
    if (!res.ok) return data.error ?? "Erreur lors de la création.";
    router.push(`/dashboard/${data.id}#key=${data.adminKey}`);
    return null;
  }

  return (
    <main className="container" style={{ maxWidth: 720, padding: "40px 16px 80px" }}>
      <h1>Créer votre assistant</h1>
      <p className="hint">Renseignez ce que vos clients demandent le plus souvent. Vous pourrez tout modifier ensuite.</p>
      <BotForm initial={EMPTY_PROFILE} submitLabel="Créer mon assistant" onSubmit={create} />
    </main>
  );
}
