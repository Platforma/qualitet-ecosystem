"use client";
import { useState } from "react";
type Item={id:string;name:string;sku?:string;price?:number;currency?:string;supplierCompanyId:string};
export default function ProductReview(){
 const [items,setItems]=useState<Item[]>([]);
 const [message,setMessage]=useState("");
 const [busy,setBusy]=useState(false);
 async function load(){setBusy(true);try{const r=await fetch("/api/admin/product-review",{cache:"no-store"});if(!r.ok)throw Error("Nie mozna pobrac ofert");const d=await r.json();setItems(d.items);setMessage("Oferty: "+d.items.length)}catch(e){setMessage(String(e))}finally{setBusy(false)}}
 async function decide(id:string,decision:string){if(!window.confirm(decision==="approve"?"Zatwierdzic oferte?":"Odrzucic oferte?"))return;setBusy(true);try{const r=await fetch("/api/admin/product-review",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({id,decision})});if(!r.ok)throw Error("Nie zapisano decyzji");await load()}catch(e){setMessage(String(e))}finally{setBusy(false)}}
 return <section className="rounded-xl border p-4"><h2 className="text-xl font-bold">QM Quality Shop - weryfikacja ofert</h2><button disabled={busy} onClick={()=>void load()} className="rounded border p-2">Pobierz szkice</button><p role="status">{message}</p>{items.map(p=><article key={p.id} className="my-2 rounded border p-3"><strong>{p.name}</strong><p>{p.sku} | {p.price} {p.currency} | Dostawca: {p.supplierCompanyId}</p><button disabled={busy} onClick={()=>void decide(p.id,"approve")} className="rounded bg-emerald-800 p-2 text-white">Zatwierdz</button> <button disabled={busy} onClick={()=>void decide(p.id,"reject")} className="rounded bg-red-800 p-2 text-white">Odrzuc</button></article>)}</section>
}
