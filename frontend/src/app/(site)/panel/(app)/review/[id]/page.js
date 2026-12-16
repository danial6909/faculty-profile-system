import { notFound, redirect } from "next/navigation";
import { getMe } from "@/lib/api/session";
import { getReviewRequest } from "@/lib/api/review";
import { getProfessorContext } from "@/lib/api/draft";
import { loadPreviewMessages } from "@/lib/preview-messages";
import { can } from "@/lib/permissions";
import ReviewDetail from "@/components/panel/review/review-detail";

export default async function ReviewDetailPage({ params }) {
  const me = await getMe();
  if (!me || !can(me, "profile.approve")) redirect("/panel");

  const { id } = await params;
  const request = await getReviewRequest(me, id);
  if (!request) notFound();

  const [context, messages] = await Promise.all([getProfessorContext(), loadPreviewMessages()]);
  return <ReviewDetail request={request} preview={{ context, messages }} />;
}