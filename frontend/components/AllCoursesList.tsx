"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchAllCourses,
  publishCourse,
  CoursesResponse,
} from "../lib/courses";
import { useDebounce } from "../hooks/useDebounce";
import toast from "react-hot-toast";
import CourseCard from "./CourseCard";

const LIMIT_OPTIONS = [5, 10, 20] as const;

export default function AllCoursesList({
  initialData,
  currentUserId,
}: {
  initialData: CoursesResponse | null;
  currentUserId: string;
}) {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const queryClient = useQueryClient();

  const {
    data,
    isLoading,
    isError,
    error: queryError,
  } = useQuery({
    queryKey: ["all-courses", page, limit, debouncedSearch],
    queryFn: () =>
      fetchAllCourses({
        page,
        limit,
        title: debouncedSearch || undefined,
      }),
    initialData:
      initialData &&
      page === 1 &&
      limit === 10 &&
      debouncedSearch === ""
        ? initialData
        : undefined,
    staleTime: 30_000,
  });

  const publishMutation = useMutation({
    mutationFn: publishCourse,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["all-courses"] });
      toast.success("Course published");
    },
    onError: (err: Error) => {
      toast.error(err.message);
    },
  });

  const result = data ?? initialData;
  const courses = result?.data ?? [];
  const total = result?.total ?? 0;
  const totalPages = Math.ceil(total / limit) || 1;

  if (isError && queryError) {
    toast.error(queryError instanceof Error ? queryError.message : "Failed to load courses");
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-4 mb-6">
        <input
          type="text"
          placeholder="Search by title..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="flex-1 min-w-[200px] max-w-sm px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
        />
        <label className="flex items-center gap-2 text-sm text-gray-600">
          Per page:
          <select
            value={limit}
            onChange={(e) => {
              setLimit(Number(e.target.value));
              setPage(1);
            }}
            className="px-3 py-2 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {LIMIT_OPTIONS.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
      </div>

      {isLoading && !result && (
        <div className="text-center text-gray-400 py-16 text-sm">
          Loading courses...
        </div>
      )}

      {!isLoading && courses.length === 0 && (
        <div className="text-center text-gray-400 py-16 text-sm">
          No courses found.
        </div>
      )}

      {courses.length > 0 && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {courses.map((course) => (
              <CourseCard
                key={course.id}
                variant="instructor"
                course={course}
                userId={currentUserId}
                onPublish={() => publishMutation.mutate(course.id)}
                publishing={
                  publishMutation.isPending &&
                  publishMutation.variables === course.id
                }
                publishError={
                  publishMutation.isError &&
                  publishMutation.variables === course.id
                    ? (publishMutation.error as Error).message
                    : null
                }
              />
            ))}
          </div>

          <div className="flex items-center justify-center gap-2 mt-8">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <span className="text-sm text-gray-600 px-2">
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </>
      )}
    </>
  );
}
