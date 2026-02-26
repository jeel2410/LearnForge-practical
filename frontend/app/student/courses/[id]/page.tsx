import { fetchCourseByIdServer } from "../../../../lib/server-courses";
import CourseDetailClient from "../../../../components/CourseDetail";

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const initialCourse = await fetchCourseByIdServer(id);

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-2xl mx-auto">
        <CourseDetailClient courseId={id} initialCourse={initialCourse} />
      </div>
    </div>
  );
}
