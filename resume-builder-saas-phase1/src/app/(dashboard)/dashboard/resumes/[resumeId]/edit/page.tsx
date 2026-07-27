import type { Metadata } from "next";

import { EditorWireframe } from "@/components/editor/editor-wireframe";

export const metadata: Metadata = {
  title: "Resume Editor",
};

export default function ResumeEditorPage() {
  return <EditorWireframe />;
}
