import type { NextApiRequest, NextApiResponse } from "next";
import { getShopDatabase } from "../../../server/mongodb";
import { getShopOwner } from "../../../server/shop-auth";
import { isRecord } from "../../../server/shop-request";

type Campaign = { _id: string; reservations: { ownerId: string; name: string; theme: string; createdAt: Date }[] };
const campaignId = "first-ten-v1";
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader("Cache-Control", "private, no-store");
  if (process.env.FIRST_TEN_ENABLED !== "true") return res.status(503).json({error:"Program not active"});
  if (req.method !== "POST") { res.setHeader("Allow","POST"); return res.status(405).end(); }
  if (!process.env.FIRST_TEN_ORIGIN || req.headers.origin !== process.env.FIRST_TEN_ORIGIN) return res.status(403).end();
  try {
    const owner = await getShopOwner(req);
    if (!owner) return res.status(401).end();
    const db = await getShopDatabase();
    if (!await db.collection("shop_accounts").findOne({ownerUserId:owner.id,status:"active"})) return res.status(403).end();
    const body: unknown = req.body;
    if (!isRecord(body) || typeof body.name !== "string" || body.name.trim().length < 2 || body.name.trim().length > 80 || typeof body.theme !== "string" || !["gold","blue","white"].includes(body.theme)) return res.status(400).end();
    const col = db.collection<Campaign>("shop_promo_campaigns");
    try { await col.updateOne({_id:campaignId},{$setOnInsert:{reservations:[]}},{upsert:true}); }
    catch (e) { if (!(typeof e === "object" && e && "code" in e && e.code === 11000)) throw e; }
    const result = await col.findOneAndUpdate({_id:campaignId,"reservations.ownerId":{$ne:owner.id},"reservations.9":{$exists:false}},{$push:{reservations:{ownerId:owner.id,name:body.name.trim(),theme:body.theme,createdAt:new Date()}}},{returnDocument:"after"});
    const current = result ?? await col.findOne({_id:campaignId});
    if (!current?.reservations.some(r=>r.ownerId===owner.id)) return res.status(409).json({error:"No places available"});
    return res.status(result ? 201 : 200).json({reserved:true,remaining:Math.max(0,10-current.reservations.length),paymentActive:false});
  } catch { return res.status(503).json({error:"Program unavailable"}); }
}
