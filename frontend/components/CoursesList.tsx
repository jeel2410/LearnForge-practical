"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchStudentCourses, enrollInCourse, CoursesResponse } from "../lib/courses";
import { useDebounce } from "../hooks/useDebounce";
import toast from "react-hot-toast";
import CourseCard from "./CourseCard";

const LIMIT = 10;

export default function CoursesList({
  initialData,
}: {
  initialData: CoursesResponse | null;
}) {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const queryClient = useQueryClient();
  const sentinelRef = useRef<HTMLDivElement>(null);

  const {
    data,
    isLoading,
    isError,
    error: queryError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ["student-courses", debouncedSearch],
    queryFn: ({ pageParam = 1 }) =>
      fetchStudentCourses({
        page: pageParam as number,
        limit: LIMIT,
        title: debouncedSearch || undefined,
      }),
    getNextPageParam: (lastPage) => {
      const loadedCount = lastPage.page * lastPage.limit;
      return loadedCount < lastPage.total ? lastPage.page + 1 : undefined;
    },
    initialPageParam: 1,
    initialData:
      initialData && debouncedSearch === ""
        ? { pages: [initialData], pageParams: [1] }
        : undefined,
    staleTime: 30_000,
  });

  const enrollMutation = useMutation({
    mutationFn: enrollInCourse,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["student-courses"] });
      toast.success("Enrolled successfully");
    },
    onError: (err: Error) => {
      toast.error(err.message);
    },
  });

  const courses = data?.pages.flatMap((page) => page.data) ?? [];

  const handleIntersection = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
        fetchNextPage();
      }
    },
    [fetchNextPage, hasNextPage, isFetchingNextPage]
  );

  useEffect(() => {
    if (isError && queryError) toast.error(queryError instanceof Error ? queryError.message : "Failed to load courses");
  }, [isError, queryError]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(handleIntersection, {
      rootMargin: "200px",
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [handleIntersection]);

  return (
    <>
      <input
        type="text"
        placeholder="Search by title..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full max-w-sm px-4 py-2 border border-gray-300 rounded-lg mb-6 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
      />

      {isLoading && (
        <div className="text-center text-gray-400 py-16 text-sm">
          Loading courses...
        </div>
      )}

      {isError && (
        <div className="text-center text-red-500 py-16 text-sm">
          Failed to load courses. Please try again.
        </div>
      )}

      {!isLoading && courses.length === 0 && !isError && (
        <div className="text-center text-gray-400 py-16 text-sm">
          No courses found.
        </div>
      )}

      {courses.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {courses.map((course) => (
            <CourseCard
              key={course.id}
              variant="student"
              course={course}
              onEnroll={() => enrollMutation.mutate(course.id)}
              enrolling={
                enrollMutation.isPending &&
                enrollMutation.variables === course.id
              }
            />
          ))}
        </div>
      )}

      <div ref={sentinelRef} className="h-1" />

      {isFetchingNextPage && (
        <div className="text-center text-gray-400 py-6 text-sm">
          Loading more courses...
        </div>
      )}

      {!hasNextPage && courses.length > 0 && (
        <div className="text-center text-gray-400 py-6 text-sm">
          You have reached the end.
        </div>
      )}
    </>
  );
}

