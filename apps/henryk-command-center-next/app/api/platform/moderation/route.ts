import {ObjectId} from "mongodb";
import {requireUser,hasRole} from "../../../../lib/server/auth";
import {platformCollections,sameOrigin} from "../../../../lib/server/platform";
export async function POST(req:Request){
 if(!sameOrigin(req))return new Response(null,{status:403});
 const a=await requireUser(req);if("response" in a)return a.response;if(!hasRole(a.user,["owner","admin"]))return new Response(null,{status:403});
 const b=await req.json().catch(()=>null);if(!b||typeof b.id!=="string"||!/^[a-f0-9]{24}$/i.test(b.id)||!["published","rejected"].includes(b.status))return new Response(null,{status:400});
 const {listings}=await platformCollections();const r=await listings.updateOne({_id:new ObjectId(b.id),status:"pending"},{$set:{status:b.status,moderatorId:a.user._id,moderatedAt:new Date()}});return Response.json({updated:r.modifiedCount});
}
