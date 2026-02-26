"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { fetchCourseById, publishCourse, CourseDetail } from "../lib/courses";
import { getUser } from "../lib/auth";

function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return secs > 0 ? `${mins}m ${secs}s` : `${mins} min`;
}

export default function InstructorCourseDetail({
  courseId,
  initialCourse,
}: {
  courseId: string;
  initialCourse: CourseDetail | null;
}) {
  const queryClient = useQueryClient();
  const userId = getUser()?.id ?? "";

  const {
    data: course,
    isLoading,
    isError,
    error: courseQueryError,
  } = useQuery({
    queryKey: ["course", courseId],
    queryFn: () => fetchCourseById(courseId),
    initialData: initialCourse ?? undefined,
    staleTime: 30_000,
  });

  useEffect(() => {
    if (isError && courseQueryError) toast.error(courseQueryError instanceof Error ? courseQueryError.message : "Failed to load course");
  }, [isError, courseQueryError]);

  const publishMutation = useMutation({
    mutationFn: () => publishCourse(courseId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["course", courseId] });
      queryClient.invalidateQueries({ queryKey: ["instructor-courses"] });
      toast.success("Course published");
    },
    onError: (err: Error) => {
      toast.error(err.message);
    },
  });

  if (isLoading) {
    return (
      <div className="text-center text-sm text-gray-400 py-16">Loading...</div>
    );
  }

  if (isError || !course) {
    return (
      <div className="text-center text-sm text-red-500 py-16">
        Course not found.
      </div>
    );
  }

  const isOwner = course.instructorId === userId;
  const isDraft = course.status === "draft";

  return (
    <div className="space-y-4">
      <Link
        href="/instructor/courses"
        className="text-sm text-blue-600 hover:underline inline-block"
      >
        ← Back to My Courses
      </Link>

      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-xl font-semibold text-gray-800">
                {course.title}
              </h1>
              <span
                className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                  isDraft
                    ? "bg-yellow-50 text-yellow-700 border border-yellow-200"
                    : "bg-green-50 text-green-700 border border-green-200"
                }`}
              >
                {isDraft ? "Draft" : "Published"}
              </span>
            </div>
            <p className="text-sm text-gray-500 mt-1 leading-relaxed">
              {course.description}
            </p>
          </div>

          {isOwner && isDraft && (
            <button
              onClick={() => publishMutation.mutate()}
              disabled={publishMutation.isPending}
              className="shrink-0 bg-blue-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {publishMutation.isPending ? "Publishing..." : "Publish Course"}
            </button>
          )}
        </div>

        {publishMutation.isError && (
          <p className="mt-3 text-xs text-red-500 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            {publishMutation.error.message}
          </p>
        )}

        {publishMutation.isSuccess && (
          <p className="mt-3 text-xs text-green-600 bg-green-50 border border-green-200 rounded-lg px-3 py-2">
            Course published successfully.
          </p>
        )}
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h2 className="text-sm font-medium text-gray-700 mb-4">
          Lessons ({course.lessons?.length ?? 0})
        </h2>

        {course.lessons && course.lessons.length > 0 ? (
          <ol className="space-y-2">
            {course.lessons.map((lesson) => (
              <li
                key={lesson.id}
                className="flex items-center justify-between px-3 py-2.5 bg-gray-50 border border-gray-100 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <span className="text-xs text-gray-400 w-5 text-right shrink-0">
                    {lesson.order}.
                  </span>
                  <span className="text-sm text-gray-700">{lesson.title}</span>
                </div>
                <span className="text-xs text-gray-400 shrink-0">
                  {formatDuration(lesson.durationSeconds)}
                </span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-sm text-gray-400">No lessons yet.</p>
        )}
      </div>
    </div>
  );
}
