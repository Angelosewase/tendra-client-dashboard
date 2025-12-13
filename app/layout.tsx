import type { Metadata } from "next";
import "./globals.css";
import {
  AuthProvider,
  ToastProvider,
  ThemeProvider,
  QueryProvider,
} from "@/providers";
import { ConvexClientProvider } from "@/providers/convex-provide";

export const metadata: Metadata = {
  title: "Tendra  Dashboard",
  description: "Secure client dashboard for Tendra platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ConvexClientProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <QueryProvider>
              <ToastProvider>
                <AuthProvider>{children}</AuthProvider>
              </ToastProvider>
            </QueryProvider>
          </ThemeProvider>
        </ConvexClientProvider>
      </body>
    </html>
  );
}
