import { promises as fs } from "node:fs";
import path from "node:path";
import type { PushSubscription } from "web-push";
import { getNotifyConfig } from "@/lib/notifications/config";
import type { NotifyState } from "@/lib/notifications/events";

/**
 * Storage for notification state and Web Push subscriptions.
 * - Upstash / Vercel KV (Redis REST) when KV_REST_API_URL is set — required on Vercel.
 * - A local JSON file (.data/notify-store.json) otherwise — fine on a normal server.
 */
export interface NotifyStore {
  getState(): Promise<NotifyState | null>;
  setState(state: NotifyState): Promise<void>;
  listSubscriptions(): Promise<PushSubscription[]>;
  addSubscription(subscription: PushSubscription): Promise<void>;
  removeSubscription(endpoint: string): Promise<void>;
}

const STATE_KEY = "didban:notify:state";
const SUBS_KEY = "didban:notify:subscriptions";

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
}

type FileData = { state: NotifyState | null; subscriptions: Record<string, PushSubscription> };

class FileStore implements NotifyStore {
  private file = path.join(process.cwd(), ".data", "notify-store.json");

  private async read(): Promise<FileData> {
    try {
      return JSON.parse(await fs.readFile(this.file, "utf8")) as FileData;
    } catch {
      return { state: null, subscriptions: {} };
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
}

export function getNotifyStore(): NotifyStore {
  const { redis } = getNotifyConfig();
  if (redis.url && redis.token) return new RedisStore(redis.url, redis.token);
  if (process.env.VERCEL) {
    throw new Error(
      "روی Vercel فایل‌سیستم دائمی نیست؛ یک دیتابیس Upstash/Vercel KV وصل کنید (KV_REST_API_URL و KV_REST_API_TOKEN)."
    );
  }
  return new FileStore();
}
