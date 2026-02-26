import { cookies } from "next/headers";
import { CoursesResponse, CourseDetail } from "./courses";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

export async function fetchAllCoursesServer(params: {
  page?: number;
  limit?: number;
  title?: string;
  status?: string;
}): Promise<CoursesResponse | null> {
  const searchParams = new URLSearchParams();
  if (params.page) searchParams.set("page", String(params.page));
  if (params.limit) searchParams.set("limit", String(params.limit));
  if (params.title) searchParams.set("title", params.title);
  if (params.status) searchParams.set("status", params.status);

  const res = await fetch(
    `${API_BASE}/courses?${searchParams.toString()}`,
    { cache: "no-store" }
  );

  if (!res.ok) return null;
  return res.json();
}

export async function fetchStudentCoursesServer(params: {
  page?: number;
  limit?: number;
  title?: string;
}): Promise<CoursesResponse | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("jwt_token")?.value;
  if (!token) return null;

  const searchParams = new URLSearchParams();
  if (params.page) searchParams.set("page", String(params.page));
  if (params.limit) searchParams.set("limit", String(params.limit));
  if (params.title) searchParams.set("title", params.title);

  const res = await fetch(
    `${API_BASE}/courses/student/courses?${searchParams.toString()}`,
    {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    }
  );

  if (!res.ok) return null;
  return res.json();
}

export async function fetchInstructorCoursesServer(params: {
  page?: number;
  limit?: number;
  title?: string;
}): Promise<CoursesResponse | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("jwt_token")?.value;
  if (!token) return null;

  const searchParams = new URLSearchParams();
  if (params.page) searchParams.set("page", String(params.page));
  if (params.limit) searchParams.set("limit", String(params.limit));
  if (params.title) searchParams.set("title", params.title);

  const res = await fetch(
    `${API_BASE}/courses/instructor/my-courses?${searchParams.toString()}`,
    {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    }
  );

  if (!res.ok) return null;
  return res.json();
}

export async function fetchCourseByIdServer(id: string): Promise<CourseDetail | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("jwt_token")?.value;
  if (!token) return null;

  const res = await fetch(`${API_BASE}/courses/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  if (!res.ok) return null;
  return res.json();
}
