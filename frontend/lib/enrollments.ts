import { getToken } from "./auth";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

export interface Enrollment {
  id: string;
  courseId: string;
  studentId: string;
  progressPercent: number;
  enrolledAt: string;
}

export interface CourseProgress {
  enrollmentId: string;
  courseId: string;
  progressPercent: number;
  enrolledAt: string;
}

export async function fetchCourseProgress(courseId: string): Promise<CourseProgress> {
  const token = getToken();
  const res = await fetch(`${API_BASE}/enrollments/${courseId}/progress`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error("Failed to fetch progress");
  return res.json();
}

export async function fetchMyEnrollments(): Promise<{ data: Enrollment[]; total: number }> {
  const token = getToken();
  const res = await fetch(`${API_BASE}/enrollments/me?limit=100`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error("Failed to fetch enrollments");
  return res.json();
}

export async function updateProgress(
  enrollmentId: string,
  progressPercent: number
): Promise<Enrollment> {
  const token = getToken();
  const res = await fetch(`${API_BASE}/enrollments/${enrollmentId}/progress`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ progressPercent }),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data?.message ?? "Failed to update progress");
  }

  return res.json();
}
