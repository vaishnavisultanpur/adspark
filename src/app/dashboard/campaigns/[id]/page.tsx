import { getServerSession } from "next-auth";
import { notFound } from "next/navigation";
import { authOptions } from "@/lib/auth";
import db from "@/lib/db";
import CampaignDetailClient from "./CampaignDetailClient";

export default async function CampaignPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  const userId = (session!.user as any).id;

  const campaign = db
    .prepare("SELECT * FROM campaigns WHERE id = ? AND user_id = ?")
    .get(params.id, userId) as any;

  if (!campaign) notFound();

  const variants = db
    .prepare("SELECT * FROM variants WHERE campaign_id = ? ORDER BY created_at ASC")
    .all(params.id) as any[];

  return <CampaignDetailClient campaign={campaign} initialVariants={variants} />;
}
