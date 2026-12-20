import { guardApi } from "@/lib/admin/auth";
import { buildDeleteArticle, buildSaveArticle, readUploads } from "@/lib/admin/ops";
import type { MutationResult, SaveArticlePayload } from "@/lib/admin/shared";
import { errorResponse, mutate, UserError } from "@/lib/admin/store";

/** Cikk mentése (új vagy meglévő). FormData: "data" = SaveArticlePayload JSON, "file:<kulcs>" = képek. */
export async function POST(req: Request) {
  const denied = await guardApi(req);
  if (denied) return denied;
  try {
    const form = await req.formData();
    const raw = form.get("data");
    if (typeof raw !== "string") throw new UserError("Hiányzó adatok.");
    const payload = JSON.parse(raw) as SaveArticlePayload;
    const uploads = await readUploads(form);
    const r = await mutate((snap) => buildSaveArticle(snap, payload, uploads));
    return Response.json({ ok: true, mode: r.mode, commitUrl: r.commitUrl, ...r.result } satisfies MutationResult);
  } catch (e) {
    return errorResponse(e);
  }
}

export async function DELETE(req: Request) {
  const denied = await guardApi(req);
  if (denied) return denied;
  try {
    const { id } = (await req.json()) as { id?: string };
    if (!id) throw new UserError("Hiányzó azonosító.");
    const r = await mutate((snap) => buildDeleteArticle(snap, id));
    return Response.json({ ok: true, mode: r.mode, commitUrl: r.commitUrl } satisfies MutationResult);
  } catch (e) {
    return errorResponse(e);
  }
}
