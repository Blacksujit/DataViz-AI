// Product Hunt's own launch badge (their embed: an image from api.producthunt.com linking to the launch page).
// It shows nothing until LAUNCH below holds the launch's id and slug, so the site never links to an empty page.
// Fill both in on launch day from the launch's Embed page on Product Hunt.
export const LAUNCH = { postId: null, slug: null };

export default function ProductHuntBadge({ theme = "light", launch = LAUNCH }) {
  if (!launch.postId || !launch.slug) return null;
  const id = encodeURIComponent(String(launch.postId));
  const slug = encodeURIComponent(launch.slug);
  return (
    <a href={`https://www.producthunt.com/posts/${slug}?embed=true&utm_source=badge-featured&utm_medium=badge&utm_source=badge-${slug}`}
      target="_blank" rel="noopener noreferrer" className="inline-block">
      <img src={`https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=${id}&theme=${theme === "dark" ? "dark" : "light"}`}
        alt="DataViz AI on Product Hunt" width="250" height="54" loading="lazy" />
    </a>
  );
}
