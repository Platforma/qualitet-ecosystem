import { createHash, randomBytes, createPublicKey, verify } from "node:crypto";

export function oidcConfig() {
 const issuer=process.env.QUALITET_OIDC_ISSUER;
 const clientId=process.env.QUALITET_OIDC_CLIENT_ID;
 const clientSecret=process.env.QUALITET_OIDC_CLIENT_SECRET;
 const redirectUri=process.env.QUALITET_OIDC_REDIRECT_URI;
 const subject=process.env.QUALITET_OIDC_OWNER_SUB;
 if(process.env.QUALITET_OIDC_ENABLED!=="true"||!issuer||!clientId||!clientSecret||!redirectUri||!subject||!issuer.startsWith("https://")||!redirectUri.startsWith("https://"))throw Error("OIDC not configured");
 const requiredAcr=process.env.OWNER_MFA_REQUIRED==="true"?process.env.QUALITET_OIDC_MFA_ACR?.trim():undefined;
 if(process.env.OWNER_MFA_REQUIRED==="true"&&(!requiredAcr||/\s/.test(requiredAcr)))throw Error("OIDC MFA assurance not configured");
 return {issuer,clientId,clientSecret,redirectUri,subject,requiredAcr};
}
export function newFlow(){
 const state=randomBytes(32).toString("base64url"),nonce=randomBytes(32).toString("base64url"),verifier=randomBytes(32).toString("base64url");
 return {state,nonce,verifier,challenge:createHash("sha256").update(verifier).digest("base64url")};
}
export async function discovery(){
 const c=oidcConfig();
 const r=await fetch(c.issuer+"/.well-known/openid-configuration",{redirect:"error",signal:AbortSignal.timeout(8000)});
 if(!r.ok)throw Error("Discovery failed");
 const d=await r.json();
 if(d.issuer!==c.issuer)throw Error("Issuer mismatch");
 for(const k of ["authorization_endpoint","token_endpoint","jwks_uri"]){if(typeof d[k]!=="string"||new URL(d[k]).origin!==new URL(c.issuer).origin)throw Error("Endpoint mismatch");}
 return d;
}
export async function redeem(code:string,verifier:string,nonce:string){
 const c=oidcConfig(),d=await discovery();
 const r=await fetch(d.token_endpoint,{method:"POST",redirect:"error",signal:AbortSignal.timeout(8000),headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({grant_type:"authorization_code",code,code_verifier:verifier,redirect_uri:c.redirectUri,client_id:c.clientId,client_secret:c.clientSecret})});
 if(!r.ok)throw Error("Token exchange failed");
 const {id_token:token}=await r.json();
 if(typeof token!=="string"||token.length>16000)throw Error("Invalid token");
 const parts=token.split(".");if(parts.length!==3)throw Error("Invalid token");
 const [h,p,s]=parts;
 const header=JSON.parse(Buffer.from(h,"base64url").toString());
 if(header.alg!=="RS256"||typeof header.kid!=="string")throw Error("Invalid algorithm");
 const keys=await fetch(d.jwks_uri,{redirect:"error",signal:AbortSignal.timeout(8000)});
 if(!keys.ok)throw Error("JWKS unavailable");
 const {keys:jwks}=await keys.json();
 const key=jwks.find((k:{kid:string;kty:string;use?:string;alg?:string})=>k.kid===header.kid&&k.kty==="RSA"&&(!k.use||k.use==="sig")&&(!k.alg||k.alg==="RS256"));
 if(!key||!verify("RSA-SHA256",Buffer.from(h+"."+p),createPublicKey({key,format:"jwk"}),Buffer.from(s,"base64url")))throw Error("Invalid signature");
 const claims=JSON.parse(Buffer.from(p,"base64url").toString());
 const now=Math.floor(Date.now()/1000);
 if(claims.iss!==c.issuer||claims.sub!==c.subject||!(claims.aud===c.clientId||(Array.isArray(claims.aud)&&claims.aud.length===1&&claims.aud[0]===c.clientId))||claims.nonce!==nonce||typeof claims.exp!=="number"||claims.exp<=now||typeof claims.iat!=="number"||claims.iat>now+60||claims.iat<now-600||(claims.azp!==undefined&&claims.azp!==c.clientId)||claims.email_verified!==true||claims.email!=="kontakt@qualitet-market.com")throw Error("Invalid owner claims");
 if(c.requiredAcr&&claims.acr!==c.requiredAcr)throw Error("Insufficient owner authentication assurance");
 return claims;
}
