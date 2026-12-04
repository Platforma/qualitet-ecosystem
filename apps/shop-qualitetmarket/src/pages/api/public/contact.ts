import type { NextApiRequest,NextApiResponse } from "next";
import { getShopDatabase } from "../../../server/mongodb";
export const config={api:{bodyParser:{sizeLimit:"8kb"}}};
const origins=["https://qualitet-market.com","https://shop-qualitetmarket.org"];
export default async function handler(req:NextApiRequest,res:NextApiResponse){
 const origin=req.headers.origin||"";
 res.setHeader("Vary","Origin");res.setHeader("Cache-Control","no-store");
 if(!origins.includes(origin))return res.status(403).end();
 res.setHeader("Access-Control-Allow-Origin",origin);
 res.setHeader("Access-Control-Allow-Methods","POST, OPTIONS");
 res.setHeader("Access-Control-Allow-Headers","Content-Type");
 if(req.method==="OPTIONS")return res.status(204).end();
 if(req.method!=="POST")return res.status(405).end();
 if(process.env.PUBLIC_CONTACT_ENABLED!=="true")return res.status(503).json({error:"Formularz nieaktywny"});
 const b=req.body;
 if(!b||typeof b.name!=="string"||typeof b.email!=="string"||typeof b.message!=="string"||!b.name.trim()||b.name.length>150||b.email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email)||!b.message.trim()||b.message.length>2000||b.website)return res.status(400).json({error:"Nieprawidłowe dane"});
 try{
 const db=await getShopDatabase();
 await db.collection("contact_inquiries").insertOne({name:b.name.trim(),email:b.email.trim(),message:b.message.trim(),source:origin,status:"NEW",marketingConsent:false,createdAt:new Date()});
 return res.status(201).json({ok:true});
 }catch{return res.status(503).json({error:"Kontakt chwilowo niedostępny"});}
}
