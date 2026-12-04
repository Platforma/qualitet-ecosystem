import {requireUser} from "../../../../lib/server/auth";
import {sameOrigin} from "../../../../lib/server/platform";
import {getCollection} from "../../../../lib/server/database";
const modes:Record<string,string>={logo:"Brief projektu logo",poster:"Treść i układ plakatu",flyer:"Treść ulotki",facebook:"Post na Facebook",product:"Opis produktu"};
export async function POST(req:Request){
 if(!sameOrigin(req))return new Response(null,{status:403});const a=await requireUser(req);if("response" in a)return a.response;
 const b=await req.json().catch(()=>null);if(!b||typeof b.mode!=="string"||!Object.hasOwn(modes,b.mode)||typeof b.prompt!=="string"||!b.prompt.trim()||b.prompt.length>2000)return new Response(null,{status:400});
 const url=process.env.PLATFORM_OLLAMA_URL,model=process.env.PLATFORM_OLLAMA_MODEL;if(!url||!model||process.env.PLATFORM_AI_ENABLED!=="true")return new Response(null,{status:503});
 const limits=await getCollection("platform_ai_limits");await limits.createIndex({key:1},{unique:true});await limits.createIndex({expiresAt:1},{expireAfterSeconds:0});const hour=Math.floor(Date.now()/3600000);const counter=await limits.findOneAndUpdate({key:a.user._id+":"+hour},{$inc:{count:1},$setOnInsert:{expiresAt:new Date((hour+1)*3600000)}},{upsert:true,returnDocument:"after"});if(!counter||counter.count>10)return new Response(null,{status:429});
 try{const r=await fetch(new URL("/api/generate",url),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model,stream:false,prompt:modes[b.mode]+": "+b.prompt,options:{num_predict:700}}),signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error();const data=await r.json();return Response.json({text:String(data.response??"").slice(0,12000)});}catch{return new Response(null,{status:503});}
}
