import { db } from "@/db/client";
import { exportUserData } from "@/features/account/application/export-user-data";
import { createUserDataRepository } from "@/features/account/infra/user-data-repository";
import { auth } from "@/features/auth/server";

export async function GET(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) return Response.json({ error: "unauthorized" }, { status: 401 });

  const data = await exportUserData(session.user.id, createUserDataRepository(db));
  if (!data) return Response.json({ error: "not_found" }, { status: 404 });

  const date = new Date().toISOString().slice(0, 10);
  return new Response(JSON.stringify(data, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="meus-dados-${date}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
