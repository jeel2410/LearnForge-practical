import { getToken } from "./auth";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

export interface Course {
  id: string;
  title: string;
  description: string;
  status: string;
  instructorId: string;
  lessons: Lesson [];
  isEnrolled: boolean;
  createdAt: string;
}

export interface Lesson {
  id: string;
  title: string;
  order: number;
  durationSeconds: number;
  courseId: string;
}

export interface CourseDetail extends Course {
  lessons: Lesson[];
}

export interface CoursesResponse {
  data: Course[];
  total: number;
  page: number;
  limit: number;
}

export async function fetchAllCourses(params: {
  page?: number;
  limit?: number;
  title?: string;
  status?: string;
}): Promise<CoursesResponse> {
  const searchParams = new URLSearchParams();
  if (params.page) searchParams.set("page", String(params.page));
  if (params.limit) searchParams.set("limit", String(params.limit));
  if (params.title) searchParams.set("title", params.title);
  if (params.status) searchParams.set("status", params.status);

  const res = await fetch(
    `${API_BASE}/courses?${searchParams.toString()}`
  );

  if (!res.ok) throw new Error("Failed to fetch courses");
  return res.json();
}

export async function fetchStudentCourses(params: {
  page?: number;
  limit?: number;
  title?: string;
}): Promise<CoursesResponse> {
  const token = getToken();
  const searchParams = new URLSearchParams();
  if (params.page) searchParams.set("page", String(params.page));
  if (params.limit) searchParams.set("limit", String(params.limit));
  if (params.title) searchParams.set("title", params.title);

  const res = await fetch(
    `${API_BASE}/courses/student/courses?${searchParams.toString()}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!res.ok) {
    throw new Error("Failed to fetch courses");
  }

  return res.json();
}

export async function fetchCourseById(id: string): Promise<CourseDetail> {
  const token = getToken();
  const res = await fetch(`${API_BASE}/courses/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error("Course not found");
  return res.json();
}

export async function fetchInstructorCourses(params: {
  page?: number;
  limit?: number;
  title?: string;
}): Promise<CoursesResponse> {
  const token = getToken();
  const searchParams = new URLSearchParams();
  if (params.page) searchParams.set("page", String(params.page));
  if (params.limit) searchParams.set("limit", String(params.limit));
  if (params.title) searchParams.set("title", params.title);

  const res = await fetch(
    `${API_BASE}/courses/instructor/my-courses?${searchParams.toString()}`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  if (!res.ok) throw new Error("Failed to fetch instructor courses");
  return res.json();
}

export async function publishCourse(courseId: string): Promise<Course> {
  const token = getToken();
  const res = await fetch(`${API_BASE}/courses/${courseId}/publish`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data?.message ?? "Failed to publish course");
  }
  return res.json();
}

export async function enrollInCourse(courseId: string): Promise<void> {
  const token = getToken();
  const res = await fetch(`${API_BASE}/enrollments`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ courseId }),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data?.message ?? "Enrollment failed");
  }
}
