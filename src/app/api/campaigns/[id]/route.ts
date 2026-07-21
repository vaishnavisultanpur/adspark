import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import db from "@/lib/db";

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = (session.user as any).id;
  const campaign = db
    .prepare("SELECT * FROM campaigns WHERE id = ? AND user_id = ?")
    .get(params.id, userId);

  if (!campaign) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const variants = db
    .prepare("SELECT * FROM variants WHERE campaign_id = ? ORDER BY created_at ASC")
    .all(params.id);

  return NextResponse.json({ campaign, variants });
}
