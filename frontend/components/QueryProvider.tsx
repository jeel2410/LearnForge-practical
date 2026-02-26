"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { Toaster } from "react-hot-toast";

export default function QueryProvider({ children }: { children: React.ReactNode }) {
  const [client] = useState(() => new QueryClient());
  return (
    <QueryClientProvider client={client}>
      {children}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: { maxWidth: 400 },
          success: {
            iconTheme: {
              primary: "var(--color-green-600, #16a34a)",
              secondary: "#fff",
            },
          },
          error: {
            iconTheme: {
              primary: "var(--color-red-600, #dc2626)",
              secondary: "#fff",
            },
          },
        }}
      />
    </QueryClientProvider>
  );
}
