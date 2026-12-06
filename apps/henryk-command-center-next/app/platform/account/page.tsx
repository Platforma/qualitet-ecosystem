import { connection } from "next/server";
import {redirect} from "next/navigation";
import {getRequestUser} from "../../../lib/server/auth";
import {platformCollections} from "../../../lib/server/platform";
export const instant = false;
export default async function Account(){ await connection();const user=await getRequestUser();if(!user)redirect("/login");const {listings}=await platformCollections();const items=await listings.find({ownerId:user._id}).limit(100).toArray();return <main className="mx-auto max-w-4xl p-8"><h1 className="text-3xl font-bold">Moje konto</h1><p>{user.name} · {user.email}</p><h2>Moje ogłoszenia</h2>{items.map(i=><p key={String(i._id)}>{String(i.title)} — {String(i.status)}</p>)}</main>;}
