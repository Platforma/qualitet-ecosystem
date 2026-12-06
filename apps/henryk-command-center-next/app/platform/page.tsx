import { connection } from "next/server";
import Link from "next/link";
import {getRequestUser} from "../../lib/server/auth";
import {platformCollections,categories} from "../../lib/server/platform";
export const instant = false;
export default async function Platform(){ await connection();const user=await getRequestUser();const {listings}=await platformCollections();const items=await listings.find({status:"published"}).sort({createdAt:-1}).limit(100).toArray();return <main className="mx-auto max-w-6xl p-8"><h1 className="text-4xl font-bold">HENRYK AI PLATFORMA</h1><p>Marketplace firm i usług</p><nav className="my-6 flex flex-wrap gap-3">{categories.map(c=><span className="rounded border p-3" key={c}>{c}</span>)}</nav><Link href={user?"/platform/account":"/login"}>Panel użytkownika</Link><section className="grid gap-4 md:grid-cols-3">{items.map(i=><article key={String(i._id)} className="rounded border p-4"><h2>{String(i.title)}</h2><p>{String(i.description)}</p><p>{(Number(i.priceGrosze)/100).toFixed(2)} PLN</p></article>)}</section></main>;}
