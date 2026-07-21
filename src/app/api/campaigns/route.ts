import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { randomUUID } from "crypto";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import db from "@/lib/db";

const campaignSchema = z.object({
  title: z.string().min(2, "Title is required"),
  productBrief: z.string().min(10, "Give a bit more detail about the product (10+ chars)"),
  productLink: z.string().url().optional().or(z.literal("")),
  tone: z.string().min(1, "Pick a brand tone"),
  audience: z.string().optional(),
});

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = (session.user as any).id;
  const campaigns = db
    .prepare("SELECT * FROM campaigns WHERE user_id = ? ORDER BY created_at DESC")
    .all(userId);

  return NextResponse.json({ campaigns });
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = campaignSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const { title, productBrief, productLink, tone, audience } = parsed.data;
  const userId = (session.user as any).id;
  const id = randomUUID();

  db.prepare(
    `INSERT INTO campaigns (id, user_id, title, product_brief, product_link, tone, audience)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(id, userId, title, productBrief, productLink || "", tone, audience || "");

  return NextResponse.json({ id }, { status: 201 });
}
