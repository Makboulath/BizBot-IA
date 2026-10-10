import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { reply, sanitizeHistory } from "@/lib/assistant";
import { getStore } from "@/lib/store";

export const maxDuration = 60;

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { botId?: unknown; messages?: unknown } | null;
  if (!body || typeof body.botId !== "string") {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }
  const history = sanitizeHistory(body.messages);
  if (!history) return NextResponse.json({ error: "Conversation invalide." }, { status: 400 });

  const store = getStore();
  const bot = await store.getBot(body.botId);
  if (!bot) return NextResponse.json({ error: "Bot introuvable." }, { status: 404 });

  if (!(await store.consumeMessage(bot.id))) {
    return NextResponse.json({
      reply: `L'assistant n'est pas disponible pour le moment. Contactez directement ${bot.name}${bot.phone ? ` au ${bot.phone}` : ""}.`,
    });
  }

  try {
    return NextResponse.json({ reply: await reply(bot, history) });
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) {
      return NextResponse.json({ error: "Trop de demandes, réessayez dans un instant." }, { status: 429 });
    }
    if (error instanceof Anthropic.APIError) {
      console.error(`Erreur API Claude ${error.status}:`, error.message);
    } else {
      console.error(error);
    }
    return NextResponse.json({ error: "Le service est momentanément indisponible." }, { status: 502 });
  }
}
