import { getRequestUser,getSessionCollection,sessionCookieName } from "../../../../lib/server/auth";
import { NextResponse } from "next/server";
export async function POST(req:Request){
 const origin=process.env.QUALITET_OIDC_REDIRECT_URI;
 if(!origin||req.headers.get("origin")!==new URL(origin).origin)return NextResponse.json({error:"Forbidden"},{status:403});
 const user=await getRequestUser(req);if(!user||user.role!=="owner")return NextResponse.json({error:"Forbidden"},{status:403});
 await (await getSessionCollection()).updateMany({userId:user._id,revokedAt:{$exists:false}},{$set:{revokedAt:new Date()}});
 const r=NextResponse.json({ok:true},{headers:{"Cache-Control":"no-store"}});r.cookies.set(sessionCookieName,"",{path:"/",maxAge:0,httpOnly:true,secure:true});return r;
}
