import { test } from "node:test";
import assert from "node:assert/strict";
import { decide, marker, REMIND_DAYS, FREE_DAYS } from "../scripts/claim-timeout.mjs";

const DAY = 86_400_000;
const now = Date.parse("2027-02-01T00:00:00Z");
const ago = (d) => new Date(now - d * DAY).toISOString();
const assigned = (d, who = "ana") => ({ event: "assigned", assignee: { login: who }, created_at: ago(d) });
const said = (d, who, body = "working on it") => ({ event: "commented", actor: { login: who }, body, created_at: ago(d) });

test("a fresh claim is left alone", () => {
  assert.equal(decide({ who: "ana", events: [assigned(3)], now }).action, "none");
});

test("14 idle days gets one reminder", () => {
  assert.equal(decide({ who: "ana", events: [assigned(REMIND_DAYS)], now }).action, "remind");
});

test("a reminder already sent is not repeated before the 21-day mark", () => {
  const events = [assigned(18), said(4, "github-actions[bot]", marker("remind", "ana"))];
  assert.equal(decide({ who: "ana", events, now }).action, "none");
});

test("no reply 7 days after the reminder frees the issue", () => {
  const events = [assigned(FREE_DAYS + 1), said(FREE_DAYS - REMIND_DAYS, "github-actions[bot]", marker("remind", "ana"))];
  assert.equal(decide({ who: "ana", events, now }).action, "free");
});

test("a comment from the assignee after the reminder resets the clock", () => {
  const events = [assigned(30), said(10, "github-actions[bot]", marker("remind", "ana")), said(2, "ana")];
  assert.equal(decide({ who: "ana", events, now }).action, "none");
});

test("an open linked pull request keeps the claim, however old", () => {
  const pr = { event: "cross-referenced", actor: { login: "ana" }, source: { issue: { pull_request: {}, state: "open" } }, created_at: ago(40) };
  assert.equal(decide({ who: "ana", events: [assigned(60), pr], now }).action, "none");
});

test("a closed linked pull request does not keep the claim", () => {
  const pr = { event: "cross-referenced", actor: { login: "bo" }, source: { issue: { pull_request: {}, state: "closed" } }, created_at: ago(40) };
  assert.equal(decide({ who: "ana", events: [assigned(60), pr], now }).action, "remind");
});

test("another person's comment doesn't count as the assignee's activity", () => {
  assert.equal(decide({ who: "ana", events: [assigned(20), said(1, "bo")], now }).action, "remind");
});
