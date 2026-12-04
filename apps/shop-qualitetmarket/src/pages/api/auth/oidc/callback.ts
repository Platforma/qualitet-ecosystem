import type {NextApiRequest,NextApiResponse} from "next";
import {redeem,oidcConfig} from "../../../../server/owner-oidc";
import {createShopSession,shopCookieName} from "../../../../server/shop-auth";
import {createHash} from "node:crypto";
export default async function handler(req:NextApiRequest,res:NextApiResponse){
 const clear="qualitet_oidc=; Path=/api/auth/oidc; HttpOnly; Secure; SameSite=Lax; Max-Age=0";
 res.setHeader("Cache-Control","no-store");if(req.method!=="GET")return res.status(405).end();
 try{const c=oidcConfig(),f=JSON.parse(req.cookies.qualitet_oidc||"null");if(!f||typeof req.query.code!=="string"||req.query.state!==f.state)throw Error();await redeem(req.query.code,f.verifier,f.nonce);const email=process.env.SHOP_OWNER_EMAIL?.trim().toLowerCase();if(!email)throw Error();const id="shop:"+createHash("sha256").update(email).digest("hex");const session=await createShopSession(id);res.setHeader("Set-Cookie",[clear,shopCookieName+"="+encodeURIComponent(session.token)+"; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age="+session.maxAge]);return res.redirect(302,new URL("/dashboard",c.redirectUri).toString());}catch{res.setHeader("Set-Cookie",clear);return res.status(401).json({error:"Logowanie SSO nieudane"});}
}
