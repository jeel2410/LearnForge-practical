import { getServerSession } from "../../../../lib/server-auth";
import { fetchAllCoursesServer } from "../../../../lib/server-courses";
import AllCoursesList from "../../../../components/AllCoursesList";
import InstructorCoursesNav from "../../../../components/InstructorCoursesNav";

export default async function InstructorAllCoursesPage() {
  const session = await getServerSession();
  const userId = session.userId ?? "";

  const initialData = await fetchAllCoursesServer({
    page: 1,
    limit: 10,
  });

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-5xl mx-auto">
        <InstructorCoursesNav />
        <h1 className="text-2xl font-semibold text-gray-800 mb-2">
          All courses
        </h1>
        <p className="text-sm text-gray-500 mb-6">
          Browse all courses. Publish your own draft courses from here.
        </p>

        <AllCoursesList initialData={initialData} currentUserId={userId} />
      </div>
    </div>
  );
}
