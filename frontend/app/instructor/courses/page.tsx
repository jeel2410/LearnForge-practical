import { fetchInstructorCoursesServer } from "../../../lib/server-courses";
import InstructorCoursesList from "../../../components/InstructorCoursesList";
import InstructorCoursesNav from "../../../components/InstructorCoursesNav";

export default async function InstructorCoursesPage() {
  const initialData = await fetchInstructorCoursesServer({ page: 1, limit: 10 });

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-5xl mx-auto">
        <InstructorCoursesNav />
        <h1 className="text-2xl font-semibold text-gray-800 mb-2">
          My courses
        </h1>
        <p className="text-sm text-gray-500 mb-6">
          Manage and publish your courses
        </p>

        <InstructorCoursesList initialData={initialData} />
      </div>
    </div>
  );
}
