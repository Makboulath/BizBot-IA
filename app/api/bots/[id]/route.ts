import { NextResponse } from "next/server";
import { getStore, keysMatch } from "@/lib/store";
import { sanitizeProfile, toPublicBot } from "@/lib/types";

type Params = { params: Promise<{ id: string }> };

/** Avec la clé admin : toutes les infos du bot. Sans : seulement ce qu'affiche le widget. */
export async function GET(request: Request, { params }: Params) {
  const { id } = await params;
  const bot = await getStore().getBot(id);
  if (!bot) return NextResponse.json({ error: "Bot introuvable." }, { status: 404 });
  if (keysMatch(bot.adminKey, request.headers.get("x-admin-key"))) {
    const { adminKey, ...rest } = bot;
    return NextResponse.json(rest);
  }
  return NextResponse.json(toPublicBot(bot));
}

export async function PUT(request: Request, { params }: Params) {
  const { id } = await params;
  const store = getStore();
  const bot = await store.getBot(id);
  if (!bot) return NextResponse.json({ error: "Bot introuvable." }, { status: 404 });
  if (!keysMatch(bot.adminKey, request.headers.get("x-admin-key"))) {
    return NextResponse.json({ error: "Accès refusé." }, { status: 401 });
  }
  const profile = sanitizeProfile(await request.json().catch(() => null));
  if (profile.name === "") {
    return NextResponse.json({ error: "Le nom de l'entreprise est obligatoire." }, { status: 400 });
  }
  const updated = await store.updateBot(id, profile);
  if (!updated) return NextResponse.json({ error: "Bot introuvable." }, { status: 404 });
  const { adminKey, ...rest } = updated;
  return NextResponse.json(rest);
}
