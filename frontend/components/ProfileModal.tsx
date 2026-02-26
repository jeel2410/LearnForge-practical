"use client";

import { useEffect, useRef, useState } from "react";
import {
  getProfile,
  updateAvatar,
  getAvatarUrl,
  type AuthUser,
} from "@/lib/auth";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

const ALLOWED_TYPES = "image/jpeg,image/png";
const MAX_MB = 2;
const MAX_BYTES = MAX_MB * 1024 * 1024;

export default function ProfileModal({
  onClose,
  onLogout,
}: {
  onClose: () => void;
  onLogout: () => void;
}) {
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const { data: profile, isLoading, error } = useQuery({
    queryKey: ["profile"],
    queryFn: getProfile,
    staleTime: 0,
  });

  useEffect(() => {
    if (error) toast.error(error instanceof Error ? error.message : "Failed to load profile");
  }, [error]);

  const avatarMutation = useMutation({
    mutationFn: updateAvatar,
    onSuccess: (user: AuthUser) => {
      queryClient.setQueryData(["profile"], user);
      setUploadError(null);
      fileInputRef.current?.form?.reset();
      toast.success("Profile picture updated");
    },
    onError: (err: Error) => {
      setUploadError(err.message);
      toast.error(err.message);
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    if (file.size > MAX_BYTES) {
      setUploadError(`Image must be ${MAX_MB} MB or smaller.`);
      return;
    }
    if (!file.type.match(/^image\/(jpeg|png)$/)) {
      setUploadError("Only JPEG and PNG images are allowed.");
      return;
    }
    avatarMutation.mutate(file);
  };

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  const avatarUrl = profile?.avatarUrl ? getAvatarUrl(profile.avatarUrl) : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-title"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b border-gray-200 flex items-center justify-between">
          <h2 id="profile-title" className="text-lg font-semibold text-gray-900">
            Profile
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-700"
            aria-label="Close"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6 space-y-6">
          {isLoading && (
            <div className="text-center text-gray-500 py-8">Loading profile…</div>
          )}
          {error && (
            <div className="text-center text-red-500 py-4">
              {error instanceof Error ? error.message : "Failed to load profile"}
            </div>
          )}
          {profile && !isLoading && (
            <>
              <div className="flex flex-col items-center gap-4">
                <div className="relative">
                  <div className="w-24 h-24 rounded-full bg-gray-200 overflow-hidden border-2 border-gray-300 flex items-center justify-center">
                    {avatarUrl ? (
                      <img
                        src={avatarUrl}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-2xl font-medium text-gray-500">
                        {profile.name.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>
                </div>

                <form className="flex flex-col items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept={ALLOWED_TYPES}
                    onChange={handleFileChange}
                    className="sr-only"
                    id="avatar-upload"
                  />
                  <label
                    htmlFor="avatar-upload"
                    className="text-sm font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
                  >
                    Change picture
                  </label>
                  <p className="text-xs text-gray-500">
                    JPEG or PNG, max {MAX_MB} MB
                  </p>
                  {avatarMutation.isPending && (
                    <p className="text-xs text-gray-500">Uploading…</p>
                  )}
                  {uploadError && (
                    <p className="text-xs text-red-500">{uploadError}</p>
                  )}
                </form>
              </div>

              <dl className="space-y-3">
                <div>
                  <dt className="text-xs font-medium text-gray-500 uppercase tracking-wide">Name</dt>
                  <dd className="text-gray-900 mt-0.5">{profile.name}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-gray-500 uppercase tracking-wide">Email</dt>
                  <dd className="text-gray-900 mt-0.5">{profile.email}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-gray-500 uppercase tracking-wide">Role</dt>
                  <dd className="text-gray-900 mt-0.5 capitalize">{profile.role}</dd>
                </div>
              </dl>

              <button
                type="button"
                onClick={onLogout}
                className="w-full py-2 text-sm font-medium text-red-600 hover:text-red-700 border border-red-200 rounded-lg hover:bg-red-50"
              >
                Sign out
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
