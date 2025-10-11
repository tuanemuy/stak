import { listComponentsAction } from "@/actions/component";
import { ComponentLibraryClient } from "@/components/component/ComponentLibraryClient";
import { AuthenticatedLayout } from "@/components/layout/AuthenticatedLayout";

export default async function ComponentLibraryPage() {
  const result = await listComponentsAction();

  return (
    <AuthenticatedLayout>
      <ComponentLibraryClient components={result.items} />
    </AuthenticatedLayout>
  );
}
