// CHANGELOG.md into releases: "## date" starts one, "- **lead** rest" is one change (issue 139)
export function parseChangelog(markdown) {
  const releases = [];
  for (const line of markdown.split("\n")) {
    const date = line.match(/^## (.+)/);
    if (date) { releases.push({ date: date[1].trim(), changes: [] }); continue; }
    const item = line.match(/^- (?:\*\*(.+?)\*\*)?\s*(.*)/);
    if (item && releases.length) releases.at(-1).changes.push({ lead: item[1] ?? "", rest: item[2] ?? "" });
  }
  return releases;
}
