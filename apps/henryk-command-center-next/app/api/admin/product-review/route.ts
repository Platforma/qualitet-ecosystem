import { ObjectId } from "mongodb";
import { NextResponse } from "next/server";
import { hasRole, requireUser } from "../../../../lib/server/auth";
import { getCollection, writeAuditLog } from "../../../../lib/server/database";
import { readJsonBody } from "../../../../lib/server/request";
export async function GET(request: Request) {
 const auth=await requireUser(request);
 if ("response" in auth) return auth.response;
 if (!hasRole(auth.user, ["owner"])) return NextResponse.json({error:"Forbidden"},{status:403});
 const rows=await getCollection("products").then(c=>c.find({status:"draft",supplierCompanyId:{$type:"string"}}).project({name:1,sku:1,price:1,currency:1,supplierCompanyId:1}).limit(100).toArray());
 return NextResponse.json({items:rows.map(p=>({id:String(p._id),name:p.name,sku:p.sku,price:p.price,currency:p.currency,supplierCompanyId:p.supplierCompanyId}))},{headers:{"Cache-Control":"no-store"}});
}
export async function PATCH(request: Request) {
 const auth=await requireUser(request);
 if ("response" in auth) return auth.response;
 if (!hasRole(auth.user, ["owner"])) return NextResponse.json({error:"Forbidden"},{status:403});
 const parsed=await readJsonBody(request,8192);
 if (!parsed.ok) return parsed.response;
 const body=parsed.body as {id?:unknown;decision?:unknown}|null;
 if (!body || typeof body.id!=="string" || !/^[a-f0-9]{24}$/i.test(body.id) || !["approve","reject"].includes(String(body.decision))) return NextResponse.json({error:"Invalid decision"},{status:400});
 const products=await getCollection("products");
 const filter={_id:new ObjectId(body.id),status:"draft",supplierCompanyId:{$type:"string"}};
 const p=await products.findOne(filter);
 if (!p) return NextResponse.json({error:"Draft not found"},{status:404});
 const approved=body.decision==="approve";
 if (approved) {
 if (typeof p.supplierCompanyId!=="string" || !ObjectId.isValid(p.supplierCompanyId) || typeof p.price!=="number" || !Number.isFinite(p.price) || p.price<0 || typeof p.name!=="string" || !p.name.trim()) return NextResponse.json({error:"Invalid product"},{status:409});
 const company=await getCollection("companies").then(c=>c.findOne({_id:new ObjectId(p.supplierCompanyId),status:"active"}));
 if (!company) return NextResponse.json({error:"Supplier inactive"},{status:409});
 }
 const result=await products.updateOne(filter,{$set:{status:approved?"active":"archived",publication:{marketplace:approved?"published":"unpublished",partnerProgram:"unpublished",aiQualitet:"unpublished"},distributionChannels:approved?["marketplace"]:[],updatedAt:new Date(),reviewedAt:new Date(),reviewedBy:auth.user._id}});
 if (!result.matchedCount) return NextResponse.json({error:"Draft changed"},{status:409});
 await writeAuditLog({actorId:auth.user._id,action:approved?"supplier.product.approve":"supplier.product.reject",entity:"products",entityId:body.id});
 return NextResponse.json({success:true},{headers:{"Cache-Control":"no-store"}});
}
