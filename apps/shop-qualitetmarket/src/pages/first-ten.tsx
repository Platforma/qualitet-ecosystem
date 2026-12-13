import { useState, type FormEvent } from "react";
import Head from "next/head";
export default function FirstTen() {
 const [name,setName]=useState("");
 const [theme,setTheme]=useState("gold");
 const [message,setMessage]=useState("");
 const [busy,setBusy]=useState(false);
 async function reserve(e:FormEvent) {
  e.preventDefault(); if(busy)return;setBusy(true);
  try {
   const r=await fetch("/api/stores/first-ten",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name,theme})});
   if(r.ok){const data=await r.json();setMessage("Rezerwacja zapisana. Pozostalo miejsc: "+data.remaining+". Bez oplat.");}
   else setMessage(r.status===401?"Zaloguj sie najpierw.":r.status===403?"Wymagane aktywne konto.":r.status===409?"Brak miejsc.":"Program niedostepny.");
  }catch{setMessage("Blad polaczenia.");}finally{setBusy(false);}
 }
 return <main style={{maxWidth:720,margin:"40px auto",padding:24}}><Head><title>QUALITET BUSINESS - Pierwsza 10</title><meta name="robots" content="noindex"/></Head><h1>PIERWSZA 10 SPRZEDAWCOW</h1><h2>29 zl / miesiac</h2><p>Przez pierwsze 3 miesiace, nastepnie 99 zl / miesiac. Limit 10 kont.</p><p>Rezerwacja nie uruchamia abonamentu ani platnosci.</p><form onSubmit={reserve}><label>Nazwa sklepu <input required minLength={2} maxLength={80} value={name} onChange={e=>setName(e.target.value)}/></label><p><label>Szablon <select value={theme} onChange={e=>setTheme(e.target.value)}><option value="gold">Premium Gold</option><option value="blue">Modern Blue</option><option value="white">Minimal White</option></select></label></p><button disabled={busy} type="submit">{busy?"Zapisywanie...":"Zarezerwuj miejsce"}</button></form><p role="status">{message}</p><p><a href="/login">Logowanie</a> | <a href="/dashboard">Panel sklepu</a></p></main>;
}
