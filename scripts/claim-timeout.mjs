// Claim timeout (spec 033): an assigned issue with no open pull request linked to it and no comment from its assignee
// for REMIND_DAYS gets one friendly reminder; after FREE_DAYS the assignee is removed with a note, so the issue is
// free again. Maintainers' own assignments are never touched. Run daily by .github/workflows/claim-timeout.yml.
import { pathToFileURL } from "node:url";

export const REMIND_DAYS = 14;
export const FREE_DAYS = 21;
const DAY = 86_400_000;
const FOOTER = "\n\n_This message is automatic. A maintainer reads every comment too._";
export const marker = (kind, who) => `<!-- claim-timeout:${kind}:${who} -->`;

// What to do for one assignee of one issue, from its timeline. Pure, so it is tested without the network.
export function decide({ who, events, now }) {
  const at = (e) => Date.parse(e.created_at ?? e.submitted_at ?? e.updated_at ?? 0);
  const linkedOpenPR = events.some(
    (e) => e.event === "cross-referenced" && e.source?.issue?.pull_request && e.source.issue.state === "open",
  );
  if (linkedOpenPR) return { action: "none", reason: "an open pull request links this issue" };
  const mine = events.filter(
    (e) =>
      (e.event === "assigned" && e.assignee?.login === who) ||
      (e.event === "commented" && e.actor?.login === who) ||
      (e.event === "cross-referenced" && e.actor?.login === who),
  );
  if (!mine.length) return { action: "none", reason: "no assignment found" };
  const last = Math.max(...mine.map(at));
  const reminded = events.find(
    (e) => e.event === "commented" && e.body?.includes(marker("remind", who)) && at(e) > last,
  );
  const idle = (now - last) / DAY;
  if (reminded && (now - at(reminded)) / DAY >= FREE_DAYS - REMIND_DAYS) return { action: "free", idle };
  if (!reminded && idle >= REMIND_DAYS) return { action: "remind", idle };
  return { action: "none", idle };
}

export const remindText = (who, issue) =>
  `${marker("remind", who)}\nHi @${who}, just checking in on #${issue}. Are you still working on it? ` +
  `If so, a quick comment here keeps it yours, and a draft pull request is welcome even if it isn't finished. ` +
  `If you can't continue, that's fine too: say so and it will go back to the list. ` +
  `If there's no update in the next ${FREE_DAYS - REMIND_DAYS} days, the issue will be unassigned so someone else can take it.` +
  FOOTER;

export const freeText = (who) =>
  `${marker("free", who)}\nThanks for your interest, @${who}. There's been no update for a while, so I've unassigned ` +
  `this issue and it's open for anyone to claim. You're welcome to ask for it again whenever you have time.` +
  FOOTER;

async function main() {
  const repo = process.env.REPO;
  const token = process.env.GH_TOKEN;
  const maintainers = new Set((process.env.MAINTAINERS ?? "").split(/[ ,]+/).filter(Boolean));
  const dry = process.env.DRY_RUN === "true";
  const api = async (path, init = {}) => {
    const res = await fetch(`https://api.github.com/${path}`, {
      ...init,
      headers: {
        authorization: `Bearer ${token}`,
        accept: "application/vnd.github+json",
        "x-github-api-version": "2022-11-28",
        ...(init.body ? { "content-type": "application/json" } : {}),
      },
    });
    if (!res.ok) throw new Error(`${init.method ?? "GET"} ${path}: ${res.status}`);
    return res.status === 204 ? null : res.json();
  };
  const all = async (path) => {
    const out = [];
    for (let page = 1; ; page++) {
      const batch = await api(`${path}${path.includes("?") ? "&" : "?"}per_page=100&page=${page}`);
      out.push(...batch);
      if (batch.length < 100) return out;
    }
  };
  const now = Date.now();
  const issues = (await all(`repos/${repo}/issues?state=open&assignee=*`)).filter((i) => !i.pull_request);
  for (const issue of issues) {
    const events = await all(`repos/${repo}/issues/${issue.number}/timeline`);
    for (const { login: who } of issue.assignees) {
      if (maintainers.has(who)) continue;
      const d = decide({ who, events, now });
      console.log(`#${issue.number} @${who}: ${d.action}${d.idle ? ` (${d.idle.toFixed(1)} days idle)` : ""}`);
      if (dry || d.action === "none") continue;
      const comment = (body) =>
        api(`repos/${repo}/issues/${issue.number}/comments`, { method: "POST", body: JSON.stringify({ body }) });
      if (d.action === "remind") await comment(remindText(who, issue.number));
      if (d.action === "free") {
        await api(`repos/${repo}/issues/${issue.number}/assignees`, {
          method: "DELETE",
          body: JSON.stringify({ assignees: [who] }),
        });
        await comment(freeText(who));
      }
    }
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main().catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
}
