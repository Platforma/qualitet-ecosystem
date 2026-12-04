import type { NextApiRequest,NextApiResponse } from "next";
export default function handler(req:NextApiRequest,res:NextApiResponse){
 res.setHeader("Access-Control-Allow-Origin","https://qualitet-market.com");
 if(req.method!=="GET"){res.setHeader("Allow","GET");return res.status(405).end();}
 return res.status(200).json({name:"„QualitetMarket” Sklep Internetowy Henryk Ślusarski",owner:"Henryk Ślusarski",nip:"6661894457",regon:"300731059",address:"ul. Władysława Broniewskiego 5/10, 62-600 Koło",phone:"+48882914429"});
}
