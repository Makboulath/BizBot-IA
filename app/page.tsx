import Link from "next/link";

const features = [
  {
    title: "Répond 24h/24",
    text: "Horaires, prix, adresse, livraison : vos clients ont une réponse immédiate, même quand vous êtes occupé ou fermé.",
  },
  {
    title: "Récupère des clients",
    text: "Quand quelqu'un veut réserver, commander ou un devis, l'assistant note son nom et son numéro. Vous le rappelez.",
  },
  {
    title: "Prêt en 5 minutes",
    text: "Remplissez un formulaire avec vos informations, copiez une ligne de code sur votre site.",
  },
];

const talk = [
  { from: "client", text: "Bonsoir, vous livrez à Akpakpa ?" },
  { from: "bot", text: "Bonsoir ! Oui, la livraison à Cotonou coûte 1 000 FCFA. Le plat du jour est à 3 500 FCFA." },
  { from: "client", text: "Je peux payer avec MTN ?" },
  { from: "bot", text: "Oui, Mobile Money MTN et Moov. Donnez-moi votre nom et votre numéro, l'équipe vous rappelle pour confirmer." },
];

const plans = [
  { name: "Essentiel", price: "29 €", detail: "environ 19 000 FCFA, 500 messages par mois", items: ["1 assistant", "Récupération des contacts", "Personnalisation des couleurs"] },
  { name: "Pro", price: "59 €", detail: "environ 38 700 FCFA, 2 000 messages par mois", items: ["Tout l'Essentiel", "Mise en place faite pour vous", "Support prioritaire"] },
];

export default function Home() {
  return (
    <main>
      <section className="container hero">
        <div>
          <h1>Un assistant qui répond à vos clients pendant que vous travaillez</h1>
          <p className="lead">Remplissez votre fiche, puis posez des questions comme le ferait un client.</p>
          <Link href="/creer" className="btn">Essayer avec un exemple</Link>
        </div>
        <figure className="talk">
          <figcaption>
            Chez Fatou <span>Exemple de conversation</span>
          </figcaption>
          <ol>
            {talk.map((m) => (
              <li key={m.text} className={m.from}>{m.text}</li>
            ))}
          </ol>
        </figure>
      </section>

      <section className="container">
        <div className="points">
          {features.map((f) => (
            <div key={f.title}>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container" style={{ padding: "64px 16px" }}>
        <h2 style={{ textAlign: "center" }}>Tarifs</h2>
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
