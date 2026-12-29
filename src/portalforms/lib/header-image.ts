import { createHash } from "node:crypto";

/*
 * A form's header image as a file of its own, at a URL that names its bytes.
 *
 * The page links /<code>/header-image?v=<version>, and the route answers with
 * headerImageResponse. Both sides use headerImageVersion, so the long-lived
 * cache header is only ever put on the bytes the URL asked for.
 */

/** `image` is the theme's `data:image/webp;base64,...` URL. */
export function headerImageVersion(image: string): string {
  return createHash("sha256").update(image).digest("hex").slice(0, 16);
}

export function headerImageResponse(image: string | null, requested: string | null): Response {
  if (!image) return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  // A URL without the current version (the image changed after the page was
  // rendered, or someone typed the address) still gets the current image, but
  // uncached: kept for a year under the old version, it would come back as the
  // wrong picture if the form ever returned to that image.
  const current = requested === headerImageVersion(image);
  return new Response(Buffer.from(image.slice(image.indexOf(",") + 1), "base64"), {
    headers: {
      "Content-Type": "image/webp",
      // `private`, because a form that needs sign-in is loaded with the reader's
      // session and its image is no more public than the form is.
      "Cache-Control": current ? "private, max-age=31536000, immutable" : "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
