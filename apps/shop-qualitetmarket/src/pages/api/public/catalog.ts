import type { NextApiRequest, NextApiResponse } from "next";
import { ObjectId } from "mongodb";
import { getShopDatabase } from "../../../server/mongodb";
export default async function handler(req: NextApiRequest,res: NextApiResponse) {
  res.setHeader("Access-Control-Allow-Origin","https://qualitet-market.com");
  res.setHeader("Cache-Control","no-store");
  if(req.method!=="GET"){res.setHeader("Allow","GET");return res.status(405).end();}
  const id=process.env.PUBLIC_STORE_ID;
  if(!id || !/^[a-f0-9]{24}$/i.test(id)) return res.status(503).json({error:"Katalog niedostępny"});
  try {
    const db=await getShopDatabase();
    const store=await db.collection("stores").findOne({_id:new ObjectId(id),status:"active",domain:"shop-qualitetmarket.org"});
    if(!store)return res.status(503).json({error:"Katalog niedostępny"});
    const productId = typeof req.query.product === "string" ? req.query.product : "";
    const query = typeof req.query.q === "string" ? req.query.q.trim().slice(0, 100) : "";
    if (productId && !/^[a-f0-9]{24}$/i.test(productId)) return res.status(400).json({error:"Nieprawidłowy produkt"});
    const tokens = query.split(/\s+/).filter(Boolean).slice(0, 8).map(token =>
      new RegExp(token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"));
    const search = tokens.length ? { $and: tokens.map(term => ({
      $or: [{name:term},{description:term}],
    })) } : {};
    const productFilter = productId ? {_id:new ObjectId(productId)} : search;
    const rows=await db.collection("products").find({storeId:id,status:"active",currency:"PLN",price:{$gte:0,$lte:1000000},...productFilter}).project({name:1,description:1,price:1}).sort({_id:1}).limit(100).toArray();
    return res.status(200).json({products:rows.filter(p=>typeof p.name==="string"&&typeof p.price==="number"&&Number.isFinite(p.price)).map(p=>({id:String(p._id),name:p.name,description:typeof p.description==="string"?p.description:"",priceGrosze:Math.round(p.price*100)}))});
  }catch{return res.status(503).json({error:"Katalog niedostępny"});}
}
