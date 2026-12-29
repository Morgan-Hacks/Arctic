import { loadForm } from "@/lib/api";
import { headerImageResponse } from "@/lib/header-image";
import { resolveFormTheme } from "../../../../../libs/ui/form-theme";

export const runtime = "nodejs";

/*
 * The form's header image as a file of its own.
 *
 * It is stored inside the theme as a data URL, and the page used to write all
 * of it (up to 350 KB) into its HTML. The page is never cached, so every view
 * downloaded the image again. Here it has a URL the browser can keep; see
 * lib/header-image.ts for when it may.
 */
export async function GET(request: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const form = await loadForm(code);
  // resolveFormTheme only lets through `data:image/webp;base64,...`.
  return headerImageResponse(
    form ? resolveFormTheme(form.theme).headerImage : null,
    new URL(request.url).searchParams.get("v"),
  );
}
