import { notFound } from "next/navigation";
import { getComponentAction } from "@/actions/component";
import { ComponentEditorClient } from "@/components/component/ComponentEditorClient";

type Props = {
  params: Promise<{
    componentId: string;
  }>;
};

export default async function ComponentEditorPage({ params }: Props) {
  const { componentId } = await params;

  try {
    const component = await getComponentAction(componentId);
    return <ComponentEditorClient component={component} />;
  } catch {
    notFound();
  }
}
