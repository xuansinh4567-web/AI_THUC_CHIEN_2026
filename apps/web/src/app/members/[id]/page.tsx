import { MemberDetailView } from "@/components/MemberDetailView";

export default async function MemberDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <MemberDetailView memberId={decodeURIComponent(id)} />;
}
