import { useEffect,useState } from "react";
type Product={id:string;name:string;description:string;priceGrosze:number};
const money=(n:number)=>new Intl.NumberFormat("pl-PL",{style:"currency",currency:"PLN"}).format(n/100);
export default function PublicCatalog(){
 const [products,setProducts]=useState<Product[]>([]);
 const [cart,setCart]=useState<Record<string,number>>({});
 const [status,setStatus]=useState("Ładowanie katalogu…");
 useEffect(()=>{const controller=new AbortController();const page=new URLSearchParams(location.search);const params=new URLSearchParams();const product=page.get("produkt");const search=page.get("q");if(product)params.set("product",product);else if(search)params.set("q",search);const endpoint="/api/public/catalog"+(params.size?"?"+params.toString():"");fetch(endpoint,{signal:controller.signal}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(data=>{setProducts(data.products);setStatus(data.products.length?"":"Brak dostępnych produktów.");}).catch(()=>{if(!controller.signal.aborted)setStatus("Katalog chwilowo niedostępny.");});return()=>controller.abort();},[]);
 const total=products.reduce((sum,p)=>sum+p.priceGrosze*(cart[p.id]||0),0);
 return <section id="katalog"><h2>Katalog produktów</h2><p><a href="/#katalog">Pokaż cały katalog</a></p><p role="status">{status}</p><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:16}}>{products.map(p=><article key={p.id} style={{border:"1px solid #ccd5df",padding:16,borderRadius:12}}><h3>{p.name}</h3><p>{p.description}</p><strong>{money(p.priceGrosze)}</strong><p><button type="button" onClick={()=>setCart(c=>({...c,[p.id]:Math.min(99,(c[p.id]||0)+1)}))}>Dodaj do koszyka</button></p></article>)}</div><h2>Koszyk</h2>{products.filter(p=>cart[p.id]>0).map(p=><p key={p.id}>{p.name} × {cart[p.id]} — {money(p.priceGrosze*cart[p.id])} <button type="button" onClick={()=>setCart(c=>({...c,[p.id]:Math.max(0,c[p.id]-1)}))}>Usuń jedną sztukę</button></p>)}<p>Razem: {money(total)}</p><p>Koszyk informacyjny. Zamówienia i płatności online nie są jeszcze dostępne.</p></section>;
}
