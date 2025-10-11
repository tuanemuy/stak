import { notFound } from "next/navigation";
import { listPagesAction } from "@/actions/page";
import { getProjectAction } from "@/actions/project";
import { AuthenticatedLayout } from "@/components/layout/AuthenticatedLayout";
import { ProjectDetailClient } from "@/components/project/ProjectDetailClient";

type Props = {
  params: Promise<{
    projectId: string;
  }>;
};

export default async function ProjectDetailPage({ params }: Props) {
  const { projectId } = await params;

  try {
    const [project, pagesResult] = await Promise.all([
      getProjectAction(projectId),
      listPagesAction(projectId),
    ]);

    return (
      <AuthenticatedLayout>
        <ProjectDetailClient project={project} pages={pagesResult.items} />
      </AuthenticatedLayout>
    );
  } catch {
    notFound();
  }
}
