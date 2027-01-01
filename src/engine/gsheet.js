// A Google Sheet link (issue 74): a sheet shared with "anyone with the link", or published to the web, is read as CSV
// straight from Google into the browser. Nothing goes to our servers, and no Google sign-in is asked for.
const ID = /docs\.google\.com\/spreadsheets\/d\/([a-zA-Z0-9_-]{20,})/;
const PUBLISHED = /docs\.google\.com\/spreadsheets\/d\/e\/([a-zA-Z0-9_-]{20,})/;

// the CSV address for a sheet link, or null when it is not a Google Sheet link
export function sheetCSVUrl(link) {
  let url;
  try { url = new URL(String(link).trim()); } catch { return null; }
  if (url.protocol !== "https:" || url.hostname !== "docs.google.com") return null;
  const gid = (url.hash.match(/gid=(\d+)/) ?? url.search.match(/gid=(\d+)/))?.[1];
  const published = url.href.match(PUBLISHED);
  if (published) return `https://docs.google.com/spreadsheets/d/e/${published[1]}/pub?output=csv${gid ? `&gid=${gid}&single=true` : ""}`;
  const id = url.href.match(ID)?.[1];
  return id ? `https://docs.google.com/spreadsheets/d/${id}/export?format=csv${gid ? `&gid=${gid}` : ""}` : null;
}

export const PRIVATE = "This sheet is private. In Google Sheets, choose Share, set General access to \"Anyone with the link\", then paste the link again.";

export async function fetchSheet(link, get = fetch) {
  const url = sheetCSVUrl(link);
  if (!url) throw new Error("That isn't a Google Sheets link. It should start with https://docs.google.com/spreadsheets/.");
  let res;
  try { res = await get(url, { credentials: "omit" }); } catch { throw new Error("The sheet could not be reached. Check your connection, or download it as a CSV file and drop that in."); }
  if (res.status === 404) throw new Error("Google says there is no sheet at that link. Check that you copied all of it.");
  if (res.status === 401 || res.status === 403) throw new Error(PRIVATE);
  if (!res.ok) throw new Error(`Google could not send the sheet (error ${res.status}). Try again, or download it as a CSV file.`);
  const text = await res.text();
  // a private sheet answers with Google's sign-in page, not CSV
  if (/^\s*</.test(text)) throw new Error(PRIVATE);
  return text;
}
