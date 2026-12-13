import type {NextApiRequest,NextApiResponse} from "next";
let busy=false;
export default async function handler(req:NextApiRequest,res:NextApiResponse){
res.setHeader("Cache-Control","no-store");
if(process.env.AURA_LOCAL_AI!=="1" || !["127.0.0.1","::1","::ffff:127.0.0.1"].includes(req.socket.remoteAddress||"") || !["127.0.0.1:3091","127.0.0.1:3092"].includes(req.headers.host||"")){return res.status(403).json({error:"Local AI disabled"});}
if(req.method!=="POST"){res.setHeader("Allow","POST");return res.status(405).end();}
if(req.headers.origin!==("http://"+req.headers.host)){return res.status(403).end();}
const q=req.body?.question;if(typeof q!=="string"||!q.trim()||q.length>1000)return res.status(400).json({error:"Invalid question"});
if(busy)return res.status(429).json({error:"AI busy"});busy=true;
try{const r=await fetch("http://127.0.0.1:11434/api/generate",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"qualitet-shop:latest",prompt:"Odpowiadaj po polsku. Pomagaj w obsludze sklepu. Nie twierdz, ze wykonales operacje. Pytanie: "+q,stream:false,keep_alive:0,options:{num_gpu:0,num_ctx:1024,num_predict:128,num_thread:2}}),signal:AbortSignal.timeout(240000)});if(!r.ok)throw new Error();const data=await r.json();return res.json({answer:data.response});}catch{return res.status(503).json({error:"Ollama unavailable"});}finally{busy=false;}
}
export const config={api:{bodyParser:{sizeLimit:"8kb"}}};