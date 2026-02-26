"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function InstructorCoursesNav() {
  const pathname = usePathname();
  const isAll = pathname === "/instructor/courses/all";

  return (
    <nav className="flex gap-1 p-1 bg-gray-100 rounded-lg w-fit mb-6">
      <Link
        href="/instructor/courses"
        className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
          !isAll
            ? "bg-white text-gray-900 shadow-sm"
            : "text-gray-600 hover:text-gray-900"
        }`}
      >
        My courses
      </Link>
      <Link
        href="/instructor/courses/all"
        className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
          isAll
            ? "bg-white text-gray-900 shadow-sm"
            : "text-gray-600 hover:text-gray-900"
        }`}
      >
        All courses
      </Link>
    </nav>
  );
}
