import { createHmac, timingSafeEqual } from "node:crypto";
import { getCollection } from "./database";

export const ownerAliases = ["kontakt@qualitet-market.com", "kontakt@shop-qualitetmarket.org"];
export function canonicalOwnerEmail(email: string, configured: string) {
  return configured === ownerAliases[0] && ownerAliases.includes(email) ? configured : email;
}

export async function verifyOwnerMfa(code: unknown, email: string): Promise<boolean> {
  const secret = process.env.OWNER_TOTP_SECRET_HEX ?? "";
  if (!/^[a-f0-9]{40,128}$/i.test(secret) || secret.length % 2 || typeof code !== "string" || !/^\d{6}$/.test(code)) return false;
  const step = Math.floor(Date.now() / 30000);
  for (const counter of [step - 1, step, step + 1]) {
    const bytes = Buffer.alloc(8);
    bytes.writeBigUInt64BE(BigInt(counter));
    const digest = createHmac("sha1", Buffer.from(secret, "hex")).update(bytes).digest();
    const offset = digest[digest.length - 1] & 15;
    const expected = String((digest.readUInt32BE(offset) & 0x7fffffff) % 1000000).padStart(6, "0");
    if (!timingSafeEqual(Buffer.from(expected), Buffer.from(code))) continue;
    const collection = await getCollection("owner_mfa_replay");
    await collection.createIndex({ email: 1 }, { unique: true });
    try {
      const result = await collection.updateOne({ email, counter: { $lt: counter } }, { $set: { email, counter } }, { upsert: true });
      return result.modifiedCount === 1 || result.upsertedCount === 1;
    } catch { return false; }
  }
  return false;
}
