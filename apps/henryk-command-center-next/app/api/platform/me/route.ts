import {requireUser} from "../../../../lib/server/auth";
import {platformCollections} from "../../../../lib/server/platform";
export async function GET(req:Request){const a=await requireUser(req);if("response" in a)return a.response;const {listings}=await platformCollections();return Response.json({profile:a.user,listings:await listings.find({ownerId:a.user._id}).sort({createdAt:-1}).limit(100).toArray()},{headers:{"Cache-Control":"private, no-store"}});}
