import Link from "next/link";
import { listProjectsAction } from "@/actions/project";
import { CreateProjectButton } from "@/components/project/CreateProjectButton";
import { ProjectGrid } from "@/components/project/ProjectGrid";
import { Button } from "@/components/ui/button";

export default async function DashboardPage() {
  const { items: projects } = await listProjectsAction();

  return (
    <div className="container max-w-7xl py-8">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Projects</h1>
            <p className="text-muted-foreground">
              Manage your website projects
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Button asChild variant="outline">
              <Link href="/profile">Profile</Link>
            </Button>
            <CreateProjectButton />
          </div>
        </div>

        <ProjectGrid projects={projects} />
      </div>
    </div>
  );
}
