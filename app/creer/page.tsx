"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BotForm, EMPTY_PROFILE, EXAMPLE_PROFILE } from "@/components/BotForm";

export default function CreatePage() {
  const router = useRouter();
  const [example, setExample] = useState(true);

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
      <div className="example-note">
        <p>
          {example
            ? "Voici la fiche d'un restaurant fictif. Créez l'assistant tel quel pour l'essayer, vous mettrez vos informations ensuite."
            : "Renseignez ce que vos clients demandent le plus souvent. Vous pourrez tout modifier ensuite."}
        </p>
        <button type="button" className="btn btn-secondary" onClick={() => setExample(!example)}>
          {example ? "Partir d'une fiche vide" : "Reprendre l'exemple"}
        </button>
      </div>
      <BotForm
        key={example ? "exemple" : "vide"}
        initial={example ? EXAMPLE_PROFILE : EMPTY_PROFILE}
        submitLabel={example ? "Essayer cet assistant" : "Créer mon assistant"}
        onSubmit={create}
      />
    </main>
  );
}
