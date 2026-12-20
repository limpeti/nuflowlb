import { guardApi } from "@/lib/admin/auth";
import { buildDeleteTag, buildSaveTag } from "@/lib/admin/ops";
import type { MutationResult, SaveTagPayload } from "@/lib/admin/shared";
import { errorResponse, mutate, UserError } from "@/lib/admin/store";

/** Tag létrehozása vagy módosítása (név, slug, kategória, és opcionálisan mely cikkekhez tartozik). */
export async function POST(req: Request) {
  const denied = await guardApi(req);
  if (denied) return denied;
  try {
    const payload = (await req.json()) as SaveTagPayload;
    const r = await mutate((snap) => buildSaveTag(snap, payload));
    return Response.json({ ok: true, mode: r.mode, commitUrl: r.commitUrl, ...r.result } satisfies MutationResult);
  } catch (e) {
    return errorResponse(e);
  }
}

/** Tag törlése: a cikkekből és a médiaelemekből is lekerül. */
export async function DELETE(req: Request) {
  const denied = await guardApi(req);
  if (denied) return denied;
  try {
    const { id } = (await req.json()) as { id?: string };
    if (!id) throw new UserError("Hiányzó azonosító.");
    const r = await mutate((snap) => buildDeleteTag(snap, id));
    return Response.json({ ok: true, mode: r.mode, commitUrl: r.commitUrl } satisfies MutationResult);
  } catch (e) {
    return errorResponse(e);
  }
}
