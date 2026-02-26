import { fetchCourseByIdServer } from "../../../../lib/server-courses";
import InstructorCourseDetail from "../../../../components/InstructorCourseDetail";

export default async function InstructorCourseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const initialCourse = await fetchCourseByIdServer(id);

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-2xl mx-auto">
        <InstructorCourseDetail courseId={id} initialCourse={initialCourse} />
      </div>
    </div>
  );
}
