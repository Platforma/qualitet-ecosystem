import {requireUser,hasRole} from "../../../../lib/server/auth";
import {getCollection} from "../../../../lib/server/database";
import {platformCollections} from "../../../../lib/server/platform";
export async function GET(req:Request){const a=await requireUser(req);if("response" in a)return a.response;if(!hasRole(a.user,["owner","admin"]))return new Response(null,{status:403});const {listings,reports}=await platformCollections();return Response.json({users:await (await getCollection("users")).countDocuments(),published:await listings.countDocuments({status:"published"}),pending:await listings.find({status:"pending"}).limit(100).toArray(),reports:await reports.countDocuments({status:"new"})},{headers:{"Cache-Control":"private, no-store"}});}
