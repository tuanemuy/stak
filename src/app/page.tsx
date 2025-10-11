import { listProjectsAction } from "@/actions/project";
import { AuthenticatedLayout } from "@/components/layout/AuthenticatedLayout";
import { DashboardClient } from "@/components/project/DashboardClient";

export default async function DashboardPage() {
  const { items: projects } = await listProjectsAction();

  return (
    <AuthenticatedLayout>
      <DashboardClient projects={projects} />
    </AuthenticatedLayout>
  );
}
