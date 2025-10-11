import { notFound } from "next/navigation";
import { getPageAction } from "@/actions/page";
import { PageEditorClient } from "@/components/project/PageEditorClient";

type Props = {
  params: Promise<{
    projectId: string;
    pageId: string;
  }>;
};

export default async function PageEditorPage({ params }: Props) {
  const { projectId, pageId } = await params;

  try {
    const page = await getPageAction(pageId);
    return <PageEditorClient projectId={projectId} page={page} />;
  } catch {
    notFound();
  }
}
