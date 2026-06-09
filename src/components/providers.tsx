"use client";

import * as React from "react";
import { ThemeProvider } from "next-themes";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SessionProvider } from "next-auth/react";
import { Toaster } from "sonner";

/**
 * Providers toàn cục: theme (dark mode) + React Query + Auth session + Toast.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  // Tạo QueryClient 1 lần/đời component (tránh tạo lại mỗi render)
  const [queryClient] = React.useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { staleTime: 60 * 1000, refetchOnWindowFocus: false },
        },
      })
  );

  return (
    <SessionProvider>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster
            position="top-center"
            richColors
            closeButton
            toastOptions={{ className: "rounded-2xl" }}
          />
        </ThemeProvider>
      </QueryClientProvider>
    </SessionProvider>
  );
}
