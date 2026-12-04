import type {NextApiRequest,NextApiResponse} from "next";
import {getShopOwner,shopCookieName} from "../../../server/shop-auth";
import {getShopDatabase} from "../../../server/mongodb";
import {hasSameOrigin} from "../../../server/shop-request";
export default async function handler(req:NextApiRequest,res:NextApiResponse){
 res.setHeader("Cache-Control","no-store");if(req.method!=="POST")return res.status(405).end();
 if(!hasSameOrigin(req))return res.status(403).end();
 const owner=await getShopOwner(req);if(!owner)return res.status(401).end();
 await (await getShopDatabase()).collection("shop_sessions").updateMany({userId:owner.id,revokedAt:{$exists:false}},{$set:{revokedAt:new Date()}});
 res.setHeader("Set-Cookie",shopCookieName+"=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0");return res.status(200).json({ok:true});
}
