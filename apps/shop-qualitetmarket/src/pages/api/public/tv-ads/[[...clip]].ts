import type { NextApiRequest, NextApiResponse } from "next";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

const tvFeed = "https://tv.qualitet-market.com/api/storefront-ads";
const clipId = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
const videoTypes = new Set(["video/mp4", "video/webm"]);
const maxFeedBytes = 32_768;

type Spot = { id: string; title: string };

export function parseSpots(payload: unknown): Spot[] {
  if (!payload || typeof payload !== "object" || !("items" in payload) || !Array.isArray(payload.items)) return [];
  return payload.items.slice(0, 50).flatMap((item: unknown) => {
    if (!item || typeof item !== "object" || !("id" in item) || !("title" in item)) return [];
    if (typeof item.id !== "string" || !clipId.test(item.id) || typeof item.title !== "string") return [];
    const title = item.title.trim().slice(0, 100);
    return title ? [{ id: item.id, title }] : [];
  });
}

async function readFeed(response: Response) {
  if (!response.body) return [];
  let size = 0;
  let json = "";
  const decoder = new TextDecoder();
  const reader = response.body.getReader();
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxFeedBytes) throw new Error("TV feed too large");
      json += decoder.decode(value, { stream: true });
    }
    return parseSpots(JSON.parse(json + decoder.decode()));
  } finally {
    await reader.cancel().catch(() => undefined);
  }
}

export const config = { api: { responseLimit: false } };

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).end();
  }
  const route = req.query.clip;
  const id = Array.isArray(route) && route.length === 1 ? route[0] : undefined;
  if (route && (!id || !clipId.test(id))) return res.status(404).end();
  const key = process.env.QUALITET_SHOP_ADS_KEY;
  const siteToken = process.env.QUALITET_TV_SITES_TOKEN;
  if (!key || key.length < 32 || !siteToken) return id ? res.status(404).end() : res.json({ items: [] });

  const headers: Record<string, string> = {
    "X-Qualitet-Ads-Key": key,
    "OAI-Sites-Authorization": `Bearer ${siteToken}`,
  };
  if (id && req.headers.range) {
    if (!/^bytes=(?:\d{1,12}-\d{0,12}|-\d{1,12})$/.test(req.headers.range)) return res.status(416).end();
    headers.Range = req.headers.range;
  }
  const controller = new AbortController();
  const cancel = () => controller.abort();
  res.once("close", cancel);
  const timeout = setTimeout(cancel, id ? 60_000 : 5_000);
  try {
    const upstream = await fetch(id ? `${tvFeed}/${id}` : tvFeed, {
      headers, redirect: "error", signal: controller.signal,
    });
    if (!id) {
      if (!upstream.ok) {
        await upstream.body?.cancel();
        return res.status(502).json({ items: [] });
      }
      return res.json({ items: await readFeed(upstream) });
    }
    if (upstream.status === 416) {
      const range = upstream.headers.get("content-range");
      if (range) res.setHeader("Content-Range", range);
      await upstream.body?.cancel();
      return res.status(416).end();
    }
    const type = upstream.headers.get("content-type");
    if (!upstream.ok || !type || !videoTypes.has(type) || !upstream.body) {
      await upstream.body?.cancel();
      return res.status(upstream.status === 404 ? 404 : 502).end();
    }
    for (const header of ["content-type", "content-length", "content-range", "accept-ranges"]) {
      const value = upstream.headers.get(header);
      if (value) res.setHeader(header, value);
    }
    res.status(upstream.status);
    await pipeline(Readable.fromWeb(upstream.body as Parameters<typeof Readable.fromWeb>[0]), res);
  } catch {
    if (!res.headersSent && !res.destroyed) res.status(502).end();
  } finally {
    clearTimeout(timeout);
    res.off("close", cancel);
  }
}
