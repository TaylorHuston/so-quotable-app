import { PersonEditor } from "./PersonEditor";

export default async function AdminPersonEditorPage({
  params,
}: {
  params: Promise<{ personId: string }>;
}) {
  const { personId } = await params;

  return <PersonEditor personId={personId} />;
}
