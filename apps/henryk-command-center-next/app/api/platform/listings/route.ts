import {requireUser} from "../../../../lib/server/auth";
import {categories,platformCollections,sameOrigin} from "../../../../lib/server/platform";
export async function GET(){const {listings}=await platformCollections();return Response.json(await listings.find({status:"published"},{projection:{title:1,description:1,category:1,priceGrosze:1,createdAt:1}}).sort({createdAt:-1}).limit(100).toArray());}
export async function POST(req:Request){
 if(!sameOrigin(req))return new Response(null,{status:403});
 const auth=await requireUser(req);if("response" in auth)return auth.response;
 const b=await req.json().catch(()=>null);
 if(!b||typeof b.title!=="string"||!b.title.trim()||b.title.length>150||typeof b.description!=="string"||b.description.length>3000||!categories.includes(b.category)||!Number.isSafeInteger(b.priceGrosze)||b.priceGrosze<0||b.priceGrosze>1000000000)return new Response(null,{status:400});
 const {listings}=await platformCollections();const r=await listings.insertOne({ownerId:auth.user._id,title:b.title.trim(),description:b.description.trim(),category:b.category,priceGrosze:b.priceGrosze,status:"pending",createdAt:new Date()});return Response.json({id:String(r.insertedId)},{status:201});
}
