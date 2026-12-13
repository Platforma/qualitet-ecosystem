export function parseCatalog(text:string,name:string):unknown{
if(name.toLowerCase().endsWith(".json"))return JSON.parse(text);
if(name.toLowerCase().endsWith(".xml")){
if(/<!DOCTYPE|<!ENTITY/i.test(text))throw Error("DTD niedozwolone");
const doc=new DOMParser().parseFromString(text,"application/xml");
if(doc.querySelector("parsererror")||doc.documentElement.tagName!=="products")throw Error("Wymagany XML products/product");
return Array.from(doc.documentElement.children).map(el=>{if(el.tagName!=="product")throw Error("Niepoprawny element XML");const get=(k:string)=>el.querySelector(k)?.textContent?.trim()||"";return {sku:get("sku"),name:get("name"),cost:get("cost")?Number(get("cost")):NaN,stock:get("stock")?Number(get("stock")):NaN};});
}
if(!name.toLowerCase().endsWith(".csv"))throw Error("Format niedozwolony");
const rows:string[][]=[];let row:string[]=[],field="",quoted=false;const sep=text.split(/\r?\n/,1)[0].includes(";")?";":",";
for(let i=0;i<text.length;i++){const c=text[i];if(c==='"'){if(quoted&&text[i+1]==='"'){field+='"';i++;}else if(quoted||field===""){quoted=!quoted;}else throw Error("Niepoprawny CSV");}else if(!quoted&&c===sep){row.push(field);field="";}else if(!quoted&&(c==="\n"||c==="\r")){if(c==="\r"&&text[i+1]==="\n")i++;row.push(field);if(row.some(v=>v.trim()))rows.push(row);row=[];field="";}else field+=c;}
if(quoted)throw Error("Niezamkniety cudzyslow CSV");row.push(field);if(row.some(v=>v.trim()))rows.push(row);
const head=rows.shift()?.map(v=>v.replace(/^\uFEFF/,"").trim().toLowerCase())||[];const keys=["sku","name","cost","stock"];if(keys.some(k=>!head.includes(k))||new Set(head).size!==head.length)throw Error("Wymagane kolumny sku,name,cost,stock");
return rows.map(r=>{if(r.length!==head.length)throw Error("Niepoprawna liczba kolumn");const get=(k:string)=>r[head.indexOf(k)].trim();return {sku:get("sku"),name:get("name"),cost:get("cost")?Number(get("cost").replace(",",".")):NaN,stock:get("stock")?Number(get("stock")):NaN};});
}