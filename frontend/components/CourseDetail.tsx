"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { fetchCourseById, enrollInCourse, CourseDetail } from "../lib/courses";
import { fetchCourseProgress, updateProgress } from "../lib/enrollments";

function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return secs > 0 ? `${mins}m ${secs}s` : `${mins} min`;
}

export default function CourseDetailClient({
  courseId,
  initialCourse,
}: {
  courseId: string;
  initialCourse: CourseDetail | null;
}) {
  const queryClient = useQueryClient();
  const [progressInput, setProgressInput] = useState<number | "">("");
  const [inputError, setInputError] = useState<string | null>(null);

  const {
    data: course,
    isLoading: courseLoading,
    isError: courseError,
    error: courseQueryError,
  } = useQuery({
    queryKey: ["course", courseId],
    queryFn: () => fetchCourseById(courseId),
    initialData: initialCourse ?? undefined,
    staleTime: 30_000,
  });

  useEffect(() => {
    if (courseError && courseQueryError) toast.error(courseQueryError instanceof Error ? courseQueryError.message : "Failed to load course");
  }, [courseError, courseQueryError]);

  const { data: progress, isLoading: progressLoading } = useQuery({
    queryKey: ["course-progress", courseId],
    queryFn: () => fetchCourseProgress(courseId),
    enabled: !!course?.isEnrolled,
    select: (data) => {
      if (progressInput === "") setProgressInput(data.progressPercent);
      return data;
    },
  });

  const enrollMutation = useMutation({
    mutationFn: () => enrollInCourse(courseId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["course", courseId] });
      queryClient.invalidateQueries({ queryKey: ["student-courses"] });
      toast.success("Enrolled successfully");
    },
    onError: (err: Error) => {
      toast.error(err.message);
    },
  });

  const progressMutation = useMutation({
    mutationFn: (value: number) => updateProgress(progress!.enrollmentId, value),
    onSuccess: () => {
      setInputError(null);
      queryClient.invalidateQueries({ queryKey: ["course-progress", courseId] });
      toast.success("Progress updated");
    },
    onError: (err: Error) => {
      setInputError(err.message);
      toast.error(err.message);
    },
  });

  const validateAndSave = () => {
    if (progressInput === "" || !progress) return;
    const value = Number(progressInput);
    if (value < 0 || value > 100) {
      setInputError("Progress must be between 0 and 100.");
      return;
    }
    if (value < progress.progressPercent) {
      setInputError("Progress cannot decrease.");
      return;
    }
    setInputError(null);
    progressMutation.mutate(value);
  };

  if (courseLoading) {
    return (
      <div className="text-center text-sm text-gray-400 py-16">Loading...</div>
    );
  }

  if (courseError || !course) {
    return (
      <div className="text-center text-sm text-red-500 py-16">
        Course not found.
      </div>
    );
  }

  const currentProgress = progress?.progressPercent ?? 0;

  return (
    <div className="space-y-4">
      <Link
        href="/student/courses"
        className="text-sm text-blue-600 hover:underline inline-block"
      >
        ← Back to Courses
      </Link>

    
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <h1 className="text-xl font-semibold text-gray-800">
              {course.title}
            </h1>
            <p className="text-sm text-gray-500 mt-2 leading-relaxed">
              {course.description}
            </p>
          </div>

          {course.isEnrolled ? (
            <span className="shrink-0 text-xs font-medium px-3 py-1.5 rounded-lg bg-green-50 text-green-700 border border-green-200">
              Enrolled
            </span>
          ) : (
            <button
              onClick={() => enrollMutation.mutate()}
              disabled={enrollMutation.isPending}
              className="shrink-0 bg-blue-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {enrollMutation.isPending ? "Enrolling..." : "Enroll"}
            </button>
          )}
        </div>

        {enrollMutation.isError && (
          <p className="mt-3 text-xs text-red-500 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            {enrollMutation.error.message}
          </p>
        )}
      </div>

      {course.isEnrolled && (
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h2 className="text-sm font-medium text-gray-700 mb-3">
            Your Progress
          </h2>

          {progressLoading ? (
            <p className="text-sm text-gray-400">Loading progress...</p>
          ) : (
            <>
              <div className="w-full bg-gray-100 rounded-full h-2 mb-1">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${currentProgress}%` }}
                />
              </div>
              <p className="text-xs text-gray-400 mb-2">
                {currentProgress}% complete
              </p>

              {progress?.enrolledAt && (
                <p className="text-xs text-gray-400 mb-4">
                  Enrolled on{" "}
                  {new Date(progress.enrolledAt).toLocaleDateString(undefined, {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </p>
              )}

              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={progressInput}
                  onChange={(e) => {
                    setInputError(null);
                    setProgressInput(
                      e.target.value === "" ? "" : Number(e.target.value)
                    );
                  }}
                  className={`w-24 border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 ${
                    inputError
                      ? "border-red-400 focus:ring-red-300"
                      : "border-gray-300 focus:ring-blue-500"
                  }`}
                  placeholder="0–100"
                />
                <span className="text-sm text-gray-400">%</span>
                <button
                  onClick={validateAndSave}
                  disabled={progressMutation.isPending || progressInput === ""}
                  className="bg-blue-600 text-white text-sm px-4 py-1.5 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {progressMutation.isPending ? "Saving..." : "Update"}
                </button>
              </div>

              {inputError && (
                <p className="mt-2 text-xs text-red-500">{inputError}</p>
              )}
              {progressMutation.isSuccess && !inputError && (
                <p className="mt-2 text-xs text-green-600">Progress updated.</p>
              )}
            </>
          )}
        </div>
      )}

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
