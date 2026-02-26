import { redirect } from "next/navigation";
import { getServerSession } from "../../lib/server-auth";
import { fetchAllCoursesServer } from "../../lib/server-courses";
import AllCoursesList from "../../components/AllCoursesList";
import Link from "next/link";

export default async function UserPage() {
  const session = await getServerSession();

  if (!session.isLoggedIn) {
    redirect("/login?from=/user");
  }

  if (session.role === "student") {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-2xl mx-auto text-center py-16">
          <h1 className="text-2xl font-semibold text-gray-800 mb-2">
            User dashboard
          </h1>
          <p className="text-gray-500 mb-6">
            You are logged in as a student. View your enrolled courses.
          </p>
          <Link
            href="/student/courses"
            className="inline-block px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
          >
            My courses
          </Link>
        </div>
      </div>
    );
  }

  if (session.role === "instructor") {
    const initialData = await fetchAllCoursesServer({
      page: 1,
      limit: 10,
    });

    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-2xl font-semibold text-gray-800 mb-2">
            All courses
          </h1>
          <p className="text-sm text-gray-500 mb-6">
            Browse all courses. Publish your own draft courses from here.
          </p>

          <AllCoursesList
            initialData={initialData}
            currentUserId={session.userId ?? ""}
          />
        </div>
      </div>
    );
  }

  redirect("/");
}
