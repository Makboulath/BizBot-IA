import { randomBytes, randomUUID, timingSafeEqual } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Bot, BotProfile, Lead } from "./types";

/**
 * Stockage des bots et des contacts.
 * - Supabase si SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY sont définis (production).
 * - Sinon un fichier JSON local (.data/db.json), pratique pour tester en local.
 */

const DEFAULT_PROFILE: BotProfile = {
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

export function currentMonth(): string {
  return new Date().toISOString().slice(0, 7);
}

export function keysMatch(expected: string, given: string | null): boolean {
  if (!given) return false;
  const a = Buffer.from(expected);
  const b = Buffer.from(given);
  return a.length === b.length && timingSafeEqual(a, b);
}

function newBot(profile: Partial<BotProfile>): Bot {
  return {
    ...DEFAULT_PROFILE,
    ...profile,
    id: randomBytes(6).toString("hex"),
    adminKey: randomBytes(24).toString("hex"),
    monthlyLimit: Number(process.env.BIZBOT_MONTHLY_LIMIT) || 500,
    usageMonth: currentMonth(),
    usageCount: 0,
    createdAt: new Date().toISOString(),
  };
}

interface Store {
  createBot(profile: Partial<BotProfile>): Promise<Bot>;
  getBot(id: string): Promise<Bot | null>;
  updateBot(id: string, profile: Partial<BotProfile>): Promise<Bot | null>;
  /** Comptabilise un message. Renvoie false si le quota mensuel est atteint. */
  consumeMessage(id: string): Promise<boolean>;
  addLead(lead: Omit<Lead, "id" | "createdAt">): Promise<Lead>;
  listLeads(botId: string): Promise<Lead[]>;
}

// ---------- Fichier JSON local ----------

interface FileDb {
  bots: Bot[];
  leads: Lead[];
}

const DB_PATH = path.join(process.cwd(), ".data", "db.json");
let fileQueue: Promise<unknown> = Promise.resolve();

async function readDb(): Promise<FileDb> {
  try {
    return JSON.parse(await fs.readFile(DB_PATH, "utf8")) as FileDb;
  } catch {
    return { bots: [], leads: [] };
  }
}

/** Sérialise les écritures pour éviter qu'elles s'écrasent entre elles. */
function withDb<T>(fn: (db: FileDb) => T): Promise<T> {
  const run = fileQueue.then(async () => {
    const db = await readDb();
    const result = fn(db);
    await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
    await fs.writeFile(DB_PATH, JSON.stringify(db, null, 2));
    return result;
  });
  fileQueue = run.catch(() => undefined);
  return run;
}

const fileStore: Store = {
  createBot: (profile) =>
    withDb((db) => {
      const bot = newBot(profile);
      db.bots.push(bot);
      return bot;
    }),
  getBot: async (id) => (await readDb()).bots.find((b) => b.id === id) ?? null,
  updateBot: (id, profile) =>
    withDb((db) => {
      const bot = db.bots.find((b) => b.id === id);
      if (!bot) return null;
      Object.assign(bot, profile);
      return bot;
    }),
  consumeMessage: (id) =>
    withDb((db) => {
      const bot = db.bots.find((b) => b.id === id);
      if (!bot) return false;
      if (bot.usageMonth !== currentMonth()) {
        bot.usageMonth = currentMonth();
        bot.usageCount = 0;
      }
      if (bot.usageCount >= bot.monthlyLimit) return false;
      bot.usageCount += 1;
      return true;
    }),
  addLead: (lead) =>
    withDb((db) => {
      const full: Lead = { ...lead, id: randomUUID(), createdAt: new Date().toISOString() };
      db.leads.push(full);
      return full;
    }),
  listLeads: async (botId) =>
    (await readDb()).leads
      .filter((l) => l.botId === botId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
};

// ---------- Supabase ----------

interface BotRow {
  id: string;
  admin_key: string;
  profile: BotProfile;
  monthly_limit: number;
  usage_month: string;
  usage_count: number;
  created_at: string;
}

interface LeadRow {
  id: string;
  bot_id: string;
  name: string;
  contact: string;
  request: string;
  created_at: string;
}

function rowToBot(row: BotRow): Bot {
  return {
    ...DEFAULT_PROFILE,
    ...row.profile,
    id: row.id,
    adminKey: row.admin_key,
    monthlyLimit: row.monthly_limit,
    usageMonth: row.usage_month,
    usageCount: row.usage_count,
    createdAt: row.created_at,
  };
}

function rowToLead(row: LeadRow): Lead {
  return {
    id: row.id,
    botId: row.bot_id,
    name: row.name,
    contact: row.contact,
    request: row.request,
    createdAt: row.created_at,
  };
}

function profileOf(bot: Bot): BotProfile {
  const { id, adminKey, monthlyLimit, usageMonth, usageCount, createdAt, ...profile } = bot;
  return profile;
}

function supabaseStore(db: SupabaseClient): Store {
  const getBot = async (id: string) => {
    const { data, error } = await db.from("bots").select("*").eq("id", id).maybeSingle();
    if (error) throw error;
    return data ? rowToBot(data as BotRow) : null;
  };

  return {
    async createBot(profile) {
      const bot = newBot(profile);
      const { error } = await db.from("bots").insert({
        id: bot.id,
        admin_key: bot.adminKey,
        profile: profileOf(bot),
        monthly_limit: bot.monthlyLimit,
        usage_month: bot.usageMonth,
        usage_count: 0,
      });
      if (error) throw error;
      return bot;
    },
    getBot,
    async updateBot(id, profile) {
      const bot = await getBot(id);
      if (!bot) return null;
      const updated = { ...bot, ...profile };
      const { error } = await db.from("bots").update({ profile: profileOf(updated) }).eq("id", id);
      if (error) throw error;
      return updated;
    },
    async consumeMessage(id) {
      const { data, error } = await db.rpc("consume_bot_message", {
        p_bot_id: id,
        p_month: currentMonth(),
      });
      if (error) throw error;
      return data === true;
    },
    async addLead(lead) {
      const { data, error } = await db
        .from("leads")
        .insert({ bot_id: lead.botId, name: lead.name, contact: lead.contact, request: lead.request })
        .select("*")
        .single();
      if (error) throw error;
      return rowToLead(data as LeadRow);
    },
    async listLeads(botId) {
      const { data, error } = await db
        .from("leads")
        .select("*")
        .eq("bot_id", botId)
        .order("created_at", { ascending: false })
        .limit(500);
      if (error) throw error;
      return (data as LeadRow[]).map(rowToLead);
    },
  };
}

let store: Store | null = null;

export function getStore(): Store {
  if (store) return store;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  store = url && key
    ? supabaseStore(createClient(url, key, { auth: { persistSession: false } }))
    : fileStore;
  return store;
}
