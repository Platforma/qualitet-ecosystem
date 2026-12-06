import { connection } from "next/server";
import {redirect} from "next/navigation";
import {getRequestUser,hasRole} from "../../../lib/server/auth";
import {platformCollections} from "../../../lib/server/platform";
export const instant = false;
export default async function Admin(){ await connection();const u=await getRequestUser();if(!u||!hasRole(u,["owner","admin"]))redirect("/login");const {listings}=await platformCollections();const pending=await listings.find({status:"pending"}).limit(100).toArray();return <main className="p-8"><h1 className="text-3xl font-bold">Administracja Marketplace</h1><p>Oczekujące: {await listings.countDocuments({status:"pending"})}</p>{pending.map(i=><article key={String(i._id)} className="border p-4"><h2>{String(i.title)}</h2><p>{String(i.description)}</p></article>)}</main>;}
