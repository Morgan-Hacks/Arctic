/**
 * The public page between editions: the detective's board, with a ringing
 * phone and an old computer on the desk under it.
 *
 * shortcut: the board is one self-contained document in public/coming-soon,
 * framed here so its 40 KB of global CSS and script cannot touch the rest of
 * the site's. Its contact address, social links and MLH badge are written into
 * that file, not read from site.config. Port it to components when the board
 * needs to share anything with the rest of the site.
 */
export default function Home() {
  return (
    <iframe
      src="/coming-soon/index.html"
      title="MorganHacks 2027 is coming soon"
      allow="autoplay"
      style={{ position: "fixed", inset: 0, width: "100%", height: "100dvh", border: 0, background: "#000" }}
    />
  );
}
