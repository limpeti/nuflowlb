import { guardApi } from "@/lib/admin/auth";
import { buildMedia, readUploads } from "@/lib/admin/ops";
import type { MediaPayload, MutationResult } from "@/lib/admin/shared";
import { errorResponse, mutate, UserError } from "@/lib/admin/store";

/** Média: új kép / új videó / módosítás / törlés. FormData: "data" = MediaPayload JSON, képnél "file:image". */
export async function POST(req: Request) {
  const denied = await guardApi(req);
  if (denied) return denied;
  try {
    const form = await req.formData();
    const raw = form.get("data");
    if (typeof raw !== "string") throw new UserError("Hiányzó adatok.");
    const payload = JSON.parse(raw) as MediaPayload;
    const uploads = await readUploads(form);
    const r = await mutate((snap) => buildMedia(snap, payload, uploads.get("image")));
    return Response.json({ ok: true, mode: r.mode, commitUrl: r.commitUrl, ...r.result } satisfies MutationResult);
  } catch (e) {
    return errorResponse(e);
  }
}
