/** A short, neutral fallback for a link that cannot open a form. */
export function NoForm() {
  return (
    <main className="notice">
      <h1>We couldn&apos;t find that form.</h1>
      <p>Check the link, or ask the organizer to share it again.</p>
    </main>
  );
}
