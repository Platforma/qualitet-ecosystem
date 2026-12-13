import { NextResponse } from "next/server";
import { discovery,newFlow,oidcConfig } from "../../../../../lib/server/owner-oidc";
export async function GET(){
 try{const c=oidcConfig(),d=await discovery(),f=newFlow();const url=new URL(d.authorization_endpoint);url.search=new URLSearchParams({response_type:"code",scope:"openid email",client_id:c.clientId,redirect_uri:c.redirectUri,state:f.state,nonce:f.nonce,code_challenge:f.challenge,code_challenge_method:"S256"}).toString();if(c.requiredAcr)url.searchParams.set("acr_values",c.requiredAcr);const r=NextResponse.redirect(url);r.cookies.set("qualitet_oidc",JSON.stringify(f),{httpOnly:true,secure:true,sameSite:"lax",path:"/api/auth/oidc",maxAge:300});r.headers.set("Cache-Control","no-store");return r;}catch{return NextResponse.json({error:"SSO niedostępne"},{status:503});}
}
