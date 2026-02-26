"use client";

import Link from "next/link";
import { Course } from "../lib/courses";

type StudentCardProps = {
  variant: "student";
  course: Course;
  onEnroll: () => void;
  enrolling: boolean;
};

type InstructorCardProps = {
  variant: "instructor";
  course: Course;
  userId: string;
  onPublish: () => void;
  publishing: boolean;
  publishError: string | null;
};

type CourseCardProps = StudentCardProps | InstructorCardProps;

export default function CourseCard(props: CourseCardProps) {
  const { course } = props;
  const lessonCount = course.lessons.length;

  if (props.variant === "student") {
    const { onEnroll, enrolling } = props;
    return (
      <Link
        href={`/student/courses/${course.id}`}
        className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col gap-3 shadow-sm hover:shadow-md transition-shadow"
      >
        <div className="flex-1">
          <h2 className="text-base font-semibold text-gray-800 line-clamp-2">
            {course.title}
          </h2>
          <p className="text-sm text-gray-500 mt-1.5 line-clamp-3">
            {course.description}
          </p>
        </div>
        <div className="flex items-center justify-between pt-2 border-t border-gray-100">
          <span className="text-xs text-gray-400">
            {lessonCount} lesson{lessonCount !== 1 ? "s" : ""}
          </span>
          <button
            onClick={(e) => {
              e.preventDefault();
              onEnroll();
            }}
            disabled={course.isEnrolled || enrolling}
            className={`text-sm px-4 py-1.5 rounded-lg font-medium transition-colors ${
              course.isEnrolled
                ? "bg-green-50 text-green-700 cursor-default border border-green-200"
                : "bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            }`}
          >
            {course.isEnrolled ? "Enrolled" : enrolling ? "Enrolling..." : "Enroll"}
          </button>
        </div>
      </Link>
    );
  }

  // Instructor variant
  const { userId, onPublish, publishing, publishError } = props;
  const isOwner = course.instructorId === userId;
  const isDraft = course.status === "draft";

  return (
    <Link
      href={`/instructor/courses/${course.id}`}
      className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col gap-3 shadow-sm hover:shadow-md transition-shadow"
    >
      <div className="flex-1">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h2 className="text-base font-semibold text-gray-800 line-clamp-2">
            {course.title}
          </h2>
          <span
            className={`shrink-0 text-xs font-medium px-2 py-0.5 rounded-full ${
              isDraft
                ? "bg-yellow-50 text-yellow-700 border border-yellow-200"
                : "bg-green-50 text-green-700 border border-green-200"
            }`}
          >
            {isDraft ? "Draft" : "Published"}
          </span>
        </div>
        <p className="text-sm text-gray-500 line-clamp-2">{course.description}</p>
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-gray-100">
        <span className="text-xs text-gray-400">
          {lessonCount} lesson{lessonCount !== 1 ? "s" : ""}
        </span>
        {isOwner && isDraft && (
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onPublish();
            }}
            disabled={publishing}
            className="text-sm px-4 py-1.5 rounded-lg font-medium bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {publishing ? "Publishing..." : "Publish"}
          </button>
        )}
      </div>

      {publishError && (
        <p
          onClick={(e) => e.preventDefault()}
          className="text-xs text-red-500 bg-red-50 border border-red-200 rounded-lg px-3 py-2"
        >
          {publishError}
        </p>
      )}
    </Link>
  );
}
