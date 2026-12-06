import { useEffect, useState } from "react";
export default function QualitetWelcome() {
 const [visible,setVisible]=useState(false);
 useEffect(()=>{try{if(sessionStorage.getItem("qualitet-welcome"))return;sessionStorage.setItem("qualitet-welcome","1");}catch{return;} const start=window.setTimeout(()=>setVisible(true),0);const end=window.setTimeout(()=>setVisible(false),1800);return()=>{window.clearTimeout(start);window.clearTimeout(end);};},[]);
 if(!visible)return null;
 return <div className="qualitet-welcome" role="status"><div className="qualitet-welcome-seal" aria-hidden="true">Q.M</div><strong>QUALITET ONE</strong><span>Jedna platforma. Wiele możliwości.</span><span>Coś się kończy, coś się zaczyna.</span><button type="button" onClick={()=>setVisible(false)}>Przejdź do aplikacji</button><style jsx>{`
 .qualitet-welcome{position:fixed;inset:0;z-index:9999;background:#101b32;color:#f5d477;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;text-align:center;padding:24px;font-family:system-ui}
 .qualitet-welcome-seal{display:grid;place-items:center;width:150px;height:150px;border:6px double #eac66a;border-radius:50%;font:bold 48px Georgia,serif;animation:qualitet-glow 1.5s ease-in-out}
 .qualitet-welcome strong{font-size:clamp(28px,6vw,48px);letter-spacing:.08em}.qualitet-welcome button{background:#eac66a;color:#101b32;border:0;border-radius:12px;padding:12px 20px;font:inherit;cursor:pointer}
 @keyframes qualitet-glow{0%{transform:scale(.8);opacity:.4}70%{transform:scale(1.05);box-shadow:0 0 45px #d4af3780}100%{transform:scale(1);opacity:1}}
 @media(prefers-reduced-motion:reduce){.qualitet-welcome-seal{animation:none}}
 `}</style></div>;
}
