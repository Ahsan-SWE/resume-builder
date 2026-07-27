import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { EditorWireframe } from "@/components/editor/editor-wireframe";
import { requireServerSession } from "@/lib/auth/session";
import { AppError } from "@/lib/errors/app-error";
import { getUserResume } from "@/lib/resumes/service";
import { resumeIdSchema } from "@/lib/resumes/validation";

export const metadata: Metadata = {
  title: "Resume Editor",
};

export const dynamic = "force-dynamic";

type ResumeEditorPageProps = {
  params: Promise<{
    resumeId: string;
  }>;
};

async function loadResumeForEditor(userId: string, resumeId: string) {
  try {
    return await getUserResume({
      userId,
      resumeId,
    });
  } catch (error) {
    if (error instanceof AppError && error.statusCode === 404) {
      notFound();
    }

    throw error;
  }
}

export default async function ResumeEditorPage({ params }: ResumeEditorPageProps) {
  const session = await requireServerSession();
  const { resumeId: rawResumeId } = await params;

  const parsedResumeId = resumeIdSchema.safeParse(rawResumeId);

  if (!parsedResumeId.success) {
    notFound();
  }

  const resume = await loadResumeForEditor(session.user.id, parsedResumeId.data);

  return (
    <EditorWireframe
      resumeId={resume.id}
      title={resume.title}
      templateKey={resume.templateKey}
    />
  );
}
