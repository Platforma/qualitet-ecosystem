import Head from "next/head";
import Link from "next/link";
import PublicCatalog from "../components/public-catalog";

export default function CompanyHome() {
  return (
    <main style={{maxWidth:960,margin:"auto",padding:"32px 20px",fontFamily:"system-ui",lineHeight:1.6}}>
      <Head><title>Qualitet Shop | Sklep internetowy</title><meta name="description" content="QualitetMarket — sklep i kontakt firmowy."/></Head>
      <header style={{display:"flex",justifyContent:"space-between",flexWrap:"wrap",gap:16}}><strong>QUALITET SHOP</strong><Link href="/dashboard">Panel sklepu</Link></header>
      <section style={{background:"#14263c",color:"white",padding:"40px 24px",borderRadius:20,margin:"24px 0"}}>
        <h1>Witaj w Qualitet Shop</h1><p>Sklep internetowy QualitetMarket. Przeglądaj dostępne produkty.</p><a style={{color:"#b7f4df"}} href="https://qualitet-market.com/">Portal firmowy</a>
      </section>
      <PublicCatalog />
      <section><h2>Kontakt i dane sprzedawcy</h2><p>„QualitetMarket” Sklep Internetowy Henryk Ślusarski</p><p>ul. Władysława Broniewskiego 5/10, 62-600 Koło</p><p>NIP: 6661894457 · REGON: 300731059</p><a href="tel:+48882914429">+48 882 914 429</a></section>
    </main>
  );
}
