import Head from "next/head";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import StorefrontAds from "../components/storefront-ads";
import PublicCatalog from "../components/public-catalog";

export default function CompanyHome() {
  const [company,setCompany]=useState<{name:string;address:string;nip:string;regon:string;phone:string}|null>(null);
  const [status,setStatus]=useState("");
  const [busy,setBusy]=useState(false);
  useEffect(()=>{fetch("/api/public/company").then(r=>{if(!r.ok)throw Error();return r.json();}).then(setCompany).catch(()=>{});},[]);
  async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();const form=e.currentTarget;setBusy(true);try{const r=await fetch("/api/public/contact",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(Object.fromEntries(new FormData(form)))});if(!r.ok)throw Error();setStatus("Zapisano zgłoszenie.");form.reset();}catch{setStatus("Formularz niedostępny. Zadzwoń do nas.");}finally{setBusy(false);}}
  return (
    <main style={{maxWidth:960,margin:"auto",padding:"32px 20px",fontFamily:"system-ui",lineHeight:1.6}}>
      <Head><title>Qualitet Shop | Sklep internetowy</title><meta name="description" content="QualitetMarket — sklep i kontakt firmowy."/></Head>
      <header style={{display:"flex",justifyContent:"space-between",flexWrap:"wrap",gap:16}}><strong>QUALITET SHOP</strong><nav aria-label="Platforma QUALITET" style={{display:"flex",gap:14,flexWrap:"wrap"}}><a href="https://qualitet-market.com/">Market</a><a href="https://tv.qualitet-market.com/">QUALITET TV</a><Link href="/dashboard">Panel sklepu</Link></nav></header>
      <section style={{background:"#14263c",color:"white",padding:"40px 24px",borderRadius:20,margin:"24px 0"}}>
        <h1>Witaj w Qualitet Shop</h1><p>Sklep internetowy QualitetMarket. Przeglądaj dostępne produkty.</p><a style={{color:"#b7f4df"}} href="https://qualitet-market.com/">Portal firmowy</a>
      </section>
      <StorefrontAds />
      <section><h2>Marketplace — firmy, reklamy i kategorie</h2><Link href="/marketplace">Przejdź do strefy marketplace</Link></section><PublicCatalog />
      <section><h2>Kontakt i dane sprzedawcy</h2>{company?<><p>{company.name}</p><p>{company.address}</p><p>NIP: {company.nip} · REGON: {company.regon}</p><a href={"tel:"+company.phone}>{company.phone}</a></>:<p>Dane firmowe: <a href="https://qualitet-market.com/#kontakt">portal firmowy</a></p>}<form onSubmit={submit}><p>Podaj dane wyłącznie w celu odpowiedzi na zapytanie. Nie wpisuj danych wrażliwych.</p><p><label>Imię lub firma <input name="name" required maxLength={150}/></label></p><p><label>E-mail <input name="email" type="email" required maxLength={254}/></label></p><p><label>Wiadomość <textarea name="message" required maxLength={2000}/></label></p><input name="website" hidden tabIndex={-1} autoComplete="off"/><button disabled={busy}>Wyślij zapytanie</button><p role="status">{status}</p></form></section>
    </main>
  );
}
