export interface BotProfile {
  name: string;
  businessType: string;
  description: string;
  hours: string;
  address: string;
  phone: string;
  offers: string;
  faq: string;
  tone: string;
  welcomeMessage: string;
  color: string;
}

export interface Bot extends BotProfile {
  id: string;
  adminKey: string;
  monthlyLimit: number;
  usageMonth: string;
  usageCount: number;
  createdAt: string;
}

export interface Lead {
  id: string;
  botId: string;
  name: string;
  contact: string;
  request: string;
  createdAt: string;
}

export interface PublicBot {
  id: string;
  name: string;
  welcomeMessage: string;
  color: string;
}

export const PROFILE_FIELDS: (keyof BotProfile)[] = [
  "name",
  "businessType",
  "description",
  "hours",
  "address",
  "phone",
  "offers",
  "faq",
  "tone",
  "welcomeMessage",
  "color",
];

const MAX_FIELD_LENGTH = 8000;

/** Garde uniquement les champs connus, en texte, tronqués à une taille raisonnable. */
export function sanitizeProfile(input: unknown): Partial<BotProfile> {
  const out: Partial<BotProfile> = {};
  if (!input || typeof input !== "object") return out;
  for (const field of PROFILE_FIELDS) {
    const value = (input as Record<string, unknown>)[field];
    if (typeof value === "string") out[field] = value.slice(0, MAX_FIELD_LENGTH).trim();
  }
  if (out.color !== undefined && !/^#[0-9a-fA-F]{6}$/.test(out.color)) delete out.color;
  return out;
}

export function toPublicBot(bot: Bot): PublicBot {
  return { id: bot.id, name: bot.name, welcomeMessage: bot.welcomeMessage, color: bot.color };
}
