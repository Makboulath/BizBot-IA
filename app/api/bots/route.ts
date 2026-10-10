import { NextResponse } from "next/server";
import { getStore } from "@/lib/store";
import { sanitizeProfile } from "@/lib/types";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const profile = sanitizeProfile(body);
  if (!profile.name) {
    return NextResponse.json({ error: "Le nom de l'entreprise est obligatoire." }, { status: 400 });
  }
  const bot = await getStore().createBot(profile);
  return NextResponse.json({ id: bot.id, adminKey: bot.adminKey }, { status: 201 });
}
