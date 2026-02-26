import { fetchStudentCoursesServer } from "../../../lib/server-courses";
import CoursesList from "../../../components/CoursesList";

export default async function StudentCoursesPage() {
  const initialData = await fetchStudentCoursesServer({ page: 1, limit: 10 });

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-2xl font-semibold text-gray-800 mb-2">
          Available Courses
        </h1>
        <p className="text-sm text-gray-500 mb-6">
          Browse and enroll in published courses
        </p>

        <CoursesList initialData={initialData} />
      </div>
    </div>
  );
}
