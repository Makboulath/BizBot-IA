import Link from "next/link";

const features = [
  {
    title: "Répond 24h/24",
    text: "Horaires, prix, adresse, livraison… Vos clients ont une réponse immédiate, même quand vous êtes occupé ou fermé.",
  },
  {
    title: "Récupère des clients",
    text: "Quand quelqu'un veut réserver, commander ou un devis, l'assistant note son nom et son numéro. Vous le rappelez.",
  },
  {
    title: "Prêt en 5 minutes",
    text: "Remplissez un formulaire avec vos informations, copiez une ligne de code sur votre site. C'est tout.",
  },
];

const plans = [
  { name: "Essentiel", price: "29 €", detail: "500 messages / mois", items: ["1 assistant", "Récupération des contacts", "Personnalisation des couleurs"] },
  { name: "Pro", price: "59 €", detail: "2 000 messages / mois", items: ["Tout l'Essentiel", "Mise en place faite pour vous", "Support prioritaire"] },
];

export default function Home() {
  return (
    <main>
      <section className="container" style={{ padding: "72px 16px 48px", textAlign: "center" }}>
        <p className="hint" style={{ fontWeight: 600, letterSpacing: 1 }}>BIZBOT IA</p>
        <h1 style={{ fontSize: "clamp(32px, 6vw, 52px)", lineHeight: 1.1, margin: "8px 0 16px" }}>
          Un assistant qui répond à vos clients pendant que vous travaillez
        </h1>
        <p style={{ fontSize: 19, color: "var(--muted)", maxWidth: 640, margin: "0 auto 28px" }}>
          Restaurants, salons, garages, boutiques : BizBot répond aux questions sur votre site et vous transmet les demandes de réservation et de devis.
        </p>
        <Link href="/creer" className="btn">Créer mon assistant gratuitement</Link>
      </section>

      <section className="container" style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))" }}>
        {features.map((f) => (
          <div key={f.title} className="card">
            <h3 style={{ marginTop: 0 }}>{f.title}</h3>
            <p style={{ margin: 0, color: "var(--muted)" }}>{f.text}</p>
          </div>
        ))}
      </section>

      <section className="container" style={{ padding: "64px 16px" }}>
        <h2 style={{ textAlign: "center" }}>Tarifs simples</h2>
        <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", maxWidth: 720, margin: "0 auto" }}>
          {plans.map((p) => (
            <div key={p.name} className="card">
              <h3 style={{ margin: 0 }}>{p.name}</h3>
              <p style={{ fontSize: 32, fontWeight: 700, margin: "8px 0 0" }}>{p.price}<span className="hint"> / mois</span></p>
              <p className="hint" style={{ marginTop: 4 }}>{p.detail}</p>
              <ul style={{ paddingLeft: 20 }}>{p.items.map((i) => <li key={i}>{i}</li>)}</ul>
            </div>
          ))}
        </div>
        <p className="hint" style={{ textAlign: "center", marginTop: 24 }}>Essai gratuit : testez votre assistant avant de payer.</p>
      </section>
    </main>
  );
}
