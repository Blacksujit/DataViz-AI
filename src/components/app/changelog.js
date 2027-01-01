// CHANGELOG.md into days: "## date" starts one, "- **lead** rest" is one change (issue 139). The text between the
// lead and the rest is kept, so "**This changelog**, linked" stays without a space before the comma.
export function parseChangelog(markdown) {
  const releases = [];
  for (const line of markdown.split("\n")) {
    const date = line.match(/^## (.+)/);
    if (date) { releases.push({ date: date[1].trim(), changes: [] }); continue; }
    const item = line.match(/^- (?:\*\*(.+?)\*\*)?(\s*)(.*)/);
    if (item && releases.length) releases.at(-1).changes.push({ lead: item[1] ?? "", gap: item[1] ? item[2] : "", rest: item[3] ?? "" });
  }
  return releases;
}
