"use client";
import { useState } from "react";
const modules = [
["🛍️","Sklep","Przeglądaj produkty i kategorie"],
["📦","Dodaj produkt AI","Przygotuj ofertę do publikacji"],
["🛒","Koszyk","Twoje zakupy"],
["🏢","Sprzedawcy","Panel firmy i abonamenty"],
["📣","Reklamy","Centrum kampanii QUALITET MARKET"],
["🚚","Dropshipping","Dostawcy i integracje"],
["🔐","Moje konto","Logowanie i rejestracja"],
["👑","OWNER","Zarządzanie platformą"]
];
export default function Home(){
const [active,setActive]=useState(0);
return <main style={{minHeight:"100vh",background:"#101b32",color:"white",padding:24,fontFamily:"system-ui"}}>
<header style={{display:"flex",alignItems:"center",gap:16}}><strong style={{border:"3px double #d4af37",borderRadius:"50%",padding:18,color:"#e9c66c"}}>Q.M</strong><h1>QUALITET SHOP</h1></header>
<p>Podgląd funkcjonalny • wersja demonstracyjna</p>
<nav style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(130px,1fr))",gap:12}}>{modules.map(([icon,name],i)=><button key={name} onClick={()=>setActive(i)} style={{padding:20,borderRadius:18,border:active===i?"3px solid white":"3px solid transparent",background:["#2563eb","#9333ea","#ea580c","#059669","#db2777","#0891b2","#475569","#a16207"][i],color:"white",cursor:"pointer",fontSize:18}}><span style={{display:"block",fontSize:34}}>{icon}</span>{name}</button>)}</nav>
<section style={{marginTop:24,padding:24,background:"#1e293b",borderRadius:18}}><h2>{modules[active][1]}</h2><p>{modules[active][2]}</p>{active===1?<><label>Nazwa produktu <input placeholder="Wpisz nazwę" /></label><p><label>Opis <textarea placeholder="Informacje o produkcie" /></label></p><p>Generowanie AI i publikacja nie są jeszcze podłączone.</p></>:<p>Moduł w przygotowaniu. Brak aktywnych transakcji i logowania w tym podglądzie.</p>}</section>
<footer style={{marginTop:32,borderTop:"1px solid #64748b",paddingTop:20}}>QUALITET • Kontakt: kontakt@qualitet-market.com • Regulaminy i polityka prywatności w przygotowaniu</footer></main>
}
