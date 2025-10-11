import { listComponentsAction } from "@/actions/component";
import { ComponentLibraryClient } from "@/components/component/ComponentLibraryClient";

export default async function ComponentLibraryPage() {
  const result = await listComponentsAction();

  return <ComponentLibraryClient components={result.items} />;
}
