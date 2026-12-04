import {getCollection} from "./database";
export const categories=["ogloszenia","auta","czesci","firmy","uslugi","hurtownie"] as const;
export async function platformCollections(){
 const listings=await getCollection("platform_listings");
 const reports=await getCollection("platform_reports");
 await Promise.all([listings.createIndex({status:1,category:1,createdAt:-1}),listings.createIndex({ownerId:1,createdAt:-1}),reports.createIndex({status:1,createdAt:-1})]);
 return {listings,reports};
}
export function sameOrigin(req:Request){const origin=process.env.PLATFORM_ORIGIN;return !!origin&&req.headers.get("origin")===origin;}
