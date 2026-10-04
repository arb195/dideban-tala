import { promises as fs } from "node:fs";
import path from "node:path";
import type { PushSubscription } from "web-push";
import { getNotifyConfig } from "@/lib/notifications/config";
import type { NotifyState } from "@/lib/notifications/events";

/**
 * Storage for notification state, Web Push subscriptions and Telegram subscribers.
 * - Upstash / Vercel KV (Redis REST) when a REST URL/token is configured — required on Vercel.
 * - A local JSON file (.data/notify-store.json) otherwise — fine on a normal server/dev machine.
 */
export interface NotifyStore {
  getState(): Promise<NotifyState | null>;
  setState(state: NotifyState): Promise<void>;

  listSubscriptions(): Promise<PushSubscription[]>;
  addSubscription(subscription: PushSubscription): Promise<void>;
  removeSubscription(endpoint: string): Promise<void>;

  listTelegramChatIds(): Promise<string[]>;
  hasTelegramChatId(chatId: string): Promise<boolean>;
  addTelegramChatId(chatId: string): Promise<void>;
  removeTelegramChatId(chatId: string): Promise<void>;
}

const STATE_KEY = "didban:notify:state";
const SUBS_KEY = "didban:notify:subscriptions";
const TELEGRAM_CHATS_KEY = "didban:telegram:subscribers";

class RedisStore implements NotifyStore {
  constructor(
    private url: string,
    private token: string
  ) {}

  private async command<T>(args: Array<string>): Promise<T> {
    const response = await fetch(this.url, {
      method: "POST",
      headers: { Authorization: `Bearer ${this.token}`, "Content-Type": "application/json" },
      body: JSON.stringify(args),
      cache: "no-store"
    });
    const json = (await response.json()) as { result?: T; error?: string };
    if (!response.ok || json.error)
      throw new Error(`Redis error: ${json.error ?? response.status}`);
    return json.result as T;
  }

  async getState() {
    const raw = await this.command<string | null>(["GET", STATE_KEY]);
    return raw ? (JSON.parse(raw) as NotifyState) : null;
  }

  async setState(state: NotifyState) {
    await this.command(["SET", STATE_KEY, JSON.stringify(state)]);
  }

  async listSubscriptions() {
    const raw = await this.command<string[]>(["HGETALL", SUBS_KEY]);
    const result: PushSubscription[] = [];
    for (let i = 1; i < raw.length; i += 2) result.push(JSON.parse(raw[i]) as PushSubscription);
    return result;
  }

  async addSubscription(subscription: PushSubscription) {
    await this.command(["HSET", SUBS_KEY, subscription.endpoint, JSON.stringify(subscription)]);
  }

  async removeSubscription(endpoint: string) {
    await this.command(["HDEL", SUBS_KEY, endpoint]);
  }

  async listTelegramChatIds() {
    return this.command<string[]>(["SMEMBERS", TELEGRAM_CHATS_KEY]);
  }

  async hasTelegramChatId(chatId: string) {
    const result = await this.command<number>(["SISMEMBER", TELEGRAM_CHATS_KEY, chatId]);
    return result === 1;
  }

  async addTelegramChatId(chatId: string) {
    await this.command(["SADD", TELEGRAM_CHATS_KEY, chatId]);
  }

  async removeTelegramChatId(chatId: string) {
    await this.command(["SREM", TELEGRAM_CHATS_KEY, chatId]);
  }
}

type FileData = {
  state: NotifyState | null;
  subscriptions: Record<string, PushSubscription>;
  telegramChatIds: string[];
};

class FileStore implements NotifyStore {
  private file = path.join(process.cwd(), ".data", "notify-store.json");

  private async read(): Promise<FileData> {
    try {
      const parsed = JSON.parse(await fs.readFile(this.file, "utf8")) as Partial<FileData>;
      return {
        state: parsed.state ?? null,
        subscriptions: parsed.subscriptions ?? {},
        telegramChatIds: parsed.telegramChatIds ?? []
      };
    } catch {
      return { state: null, subscriptions: {}, telegramChatIds: [] };
    }
  }

  private async write(data: FileData) {
    await fs.mkdir(path.dirname(this.file), { recursive: true });
    const tmp = `${this.file}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(data, null, 2), "utf8");
    await fs.rename(tmp, this.file);
  }

  async getState() {
    return (await this.read()).state;
  }

  async setState(state: NotifyState) {
    const data = await this.read();
    await this.write({ ...data, state });
  }

  async listSubscriptions() {
    return Object.values((await this.read()).subscriptions);
  }

  async addSubscription(subscription: PushSubscription) {
    const data = await this.read();
    data.subscriptions[subscription.endpoint] = subscription;
    await this.write(data);
  }

  async removeSubscription(endpoint: string) {
    const data = await this.read();
    delete data.subscriptions[endpoint];
    await this.write(data);
  }

  async listTelegramChatIds() {
    return (await this.read()).telegramChatIds;
  }

  async hasTelegramChatId(chatId: string) {
    return (await this.read()).telegramChatIds.includes(chatId);
  }

  async addTelegramChatId(chatId: string) {
    const data = await this.read();
    if (!data.telegramChatIds.includes(chatId)) data.telegramChatIds.push(chatId);
    await this.write(data);
  }

  async removeTelegramChatId(chatId: string) {
    const data = await this.read();
    data.telegramChatIds = data.telegramChatIds.filter((id) => id !== chatId);
    await this.write(data);
  }
}

export function getNotifyStore(): NotifyStore {
  const { redis } = getNotifyConfig();
  if (redis.url && redis.token) return new RedisStore(redis.url, redis.token);
  if (process.env.VERCEL) {
    throw new Error(
      "روی Vercel فایل‌سیستم دائمی نیست؛ یک دیتابیس Upstash/Vercel KV وصل کنید (KV_REST_API_URL/KV_REST_API_TOKEN یا UPSTASH_REDIS_REST_URL/UPSTASH_REDIS_REST_TOKEN)."
    );
  }
  return new FileStore();
}
