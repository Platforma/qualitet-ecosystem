// Product feed adapters. CSV covers native exports as well as BaseLinker and
// Allegro product exports (both export CSV with these column names), while XML
// covers supplier feeds and XML variants of the same exports.
export const productImportFormats = ["csv", "xml", "baselinker", "allegro"] as const;
export type ProductImportFormat = (typeof productImportFormats)[number];

export const productImportHeaders = [
  "name",
  "sku",
  "description",
  "wholesale_price",
  "retail_price",
  "currency",
  "partner_commission",
] as const;

export function detectProductImportFormat(filename: string): ProductImportFormat {
  const name = filename.toLowerCase();
  if (name.endsWith(".xml")) return "xml";
  if (name.includes("baselinker")) return "baselinker";
  if (name.includes("allegro")) return "allegro";
  return "csv";
}

function decodeXml(value: string) {
  return value
    .replace(/^<!\[CDATA\[([\s\S]*?)\]\]>$/, "$1")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&")
    .trim();
}

function readTag(block: string, tags: string[]) {
  for (const tag of tags) {
    const match = block.match(
      new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)</${tag}>`, "i"),
    );
    if (match) return decodeXml(match[1]);
  }
  return "";
}

export function parseXmlProductRows(source: string): string[][] {
  const blocks = [...source.matchAll(/<product\b[^>]*>([\s\S]*?)<\/product>/gi)];
  const rows: string[][] = [[...productImportHeaders]];
  for (const block of blocks) {
    const body = block[1];
    rows.push([
      readTag(body, ["name", "product_name", "title"]),
      readTag(body, ["sku", "product_code", "code", "ean"]),
      readTag(body, ["description", "desc", "long_description"]),
      readTag(body, ["wholesale_price", "wholesalePrice", "wholesale", "cost"]),
      readTag(body, ["retail_price", "retailPrice", "price", "regular_price"]),
      readTag(body, ["currency"]),
      readTag(body, ["partner_commission", "partnerCommission", "commission"]),
    ]);
  }
  return rows;
}
