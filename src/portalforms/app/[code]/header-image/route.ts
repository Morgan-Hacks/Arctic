import { loadForm } from "@/lib/api";
import { resolveFormTheme } from "../../../../../libs/ui/form-theme";

export const runtime = "nodejs";

/*
 * The form's header image as a file of its own.
 *
 * It is stored inside the theme as a data URL, and the page used to write all
 * of it (up to 350 KB) into its HTML. The page is never cached, so every view
 * downloaded the image again. Here it has a URL the browser can keep: the page
 * adds ?v=<hash of the image>, so a new image is a new URL and this one can be
 * cached for good.
 *
 * `private`, because a form that needs sign-in is loaded with the reader's
 * session and its image is no more public than the form is.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const form = await loadForm(code);
  const image = form ? resolveFormTheme(form.theme).headerImage : null;
  if (!image) return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  // resolveFormTheme only lets through `data:image/webp;base64,...`.
  return new Response(Buffer.from(image.slice(image.indexOf(",") + 1), "base64"), {
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "private, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
