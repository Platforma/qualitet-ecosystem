import type {NextApiRequest,NextApiResponse} from "next";
import {discovery,newFlow,oidcConfig} from "../../../../server/owner-oidc";
export default async function handler(req:NextApiRequest,res:NextApiResponse){
 res.setHeader("Cache-Control","no-store");if(req.method!=="GET")return res.status(405).end();
 try{const c=oidcConfig(),d=await discovery(),f=newFlow();const url=new URL(d.authorization_endpoint);url.search=new URLSearchParams({response_type:"code",scope:"openid email",client_id:c.clientId,redirect_uri:c.redirectUri,state:f.state,nonce:f.nonce,code_challenge:f.challenge,code_challenge_method:"S256"}).toString();res.setHeader("Set-Cookie","qualitet_oidc="+encodeURIComponent(JSON.stringify(f))+"; Path=/api/auth/oidc; HttpOnly; Secure; SameSite=Lax; Max-Age=300");return res.redirect(302,url.toString());}catch{return res.status(503).json({error:"SSO niedostępne"});}
}
