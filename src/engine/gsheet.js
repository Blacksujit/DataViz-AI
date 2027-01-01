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

export const PRIVATE = "Google didn't send this sheet, which usually means it is private. In Google Sheets, choose Share, set General access to \"Anyone with the link\", then paste the link again.";
export const OFFLINE = "The sheet could not be reached. Check your connection, or download it as a CSV file and drop that in.";

// Google's sign-in or error page, as opposed to a CSV whose first header happens to start with "<"
const isPage = (type, text) => /text\/html/i.test(type ?? "") || /^\s*<(!doctype html|html[\s>])/i.test(text);

export async function fetchSheet(link, get = fetch, signal) {
  const url = sheetCSVUrl(link);
  if (!url) throw new Error("That isn't a Google Sheets link. It should start with https://docs.google.com/spreadsheets/.");
  let res;
  try { res = await get(url, { credentials: "omit", signal }); } catch (e) {
    if (e?.name === "AbortError") throw e;
    // a private sheet is redirected to Google's sign-in page, which a page can't read, so the browser reports a
    // network error; when the device is online that is far more likely than Google being down
    throw new Error(globalThis.navigator?.onLine === false ? OFFLINE : PRIVATE);
  }
  if (res.status === 404) throw new Error("Google says there is no sheet at that link. Check that you copied all of it.");
  if (res.status === 401 || res.status === 403) throw new Error(PRIVATE);
  if (!res.ok) throw new Error(`Google could not send the sheet (error ${res.status}). Try again, or download it as a CSV file.`);
  const text = await res.text();
  if (isPage(res.headers?.get?.("content-type"), text)) throw new Error(PRIVATE);
  return text;
}
