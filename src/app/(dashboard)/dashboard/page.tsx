import { ResumeDashboard } from "@/components/dashboard/resume-dashboard";
import { requireServerSession } from "@/lib/auth/session";
import { listUserResumes } from "@/lib/resumes/service";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await requireServerSession();

  const [active, deleted] = await Promise.all([
    listUserResumes({
      userId: session.user.id,
      status: "active",
      limit: 100,
    }),
    listUserResumes({
      userId: session.user.id,
      status: "deleted",
      limit: 100,
    }),
  ]);

  return <ResumeDashboard activeResumes={active.items} deletedResumes={deleted.items} />;
}
