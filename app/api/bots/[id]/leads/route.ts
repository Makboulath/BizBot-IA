import { NextResponse } from "next/server";
import { getStore, keysMatch } from "@/lib/store";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const store = getStore();
  const bot = await store.getBot(id);
  if (!bot) return NextResponse.json({ error: "Bot introuvable." }, { status: 404 });
  if (!keysMatch(bot.adminKey, request.headers.get("x-admin-key"))) {
    return NextResponse.json({ error: "Accès refusé." }, { status: 401 });
  }
  return NextResponse.json(await store.listLeads(id));
}
