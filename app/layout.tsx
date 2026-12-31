import "./globals.css";
import { JetBrains_Mono, Merriweather } from "next/font/google";
import { cn } from "@/lib/utils";
import { ClerkProvider } from "@clerk/nextjs";
import { Metadata } from "next";
import { Toaster } from "@/components/ui/toast";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import AppSidebar from "@/components/AppSidebar";
import ReactQuaryWrapper from "@/components/ReactQuaryWrapper";

const merriweatherHeading = Merriweather({
  subsets: ["latin"],
  variable: "--font-heading",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "Admin Panel",
  description: "Platform for learning Czech language",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={cn(
        "h-full",
        "font-mono",
        jetbrainsMono.variable,
        merriweatherHeading.variable,
      )}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <ReactQuaryWrapper>
          <ClerkProvider>
            <SidebarProvider>
              <AppSidebar />
              <main className="w-full flex flex-col">
                <SidebarTrigger />
                {children}
              </main>
            </SidebarProvider>
          </ClerkProvider>
        </ReactQuaryWrapper>
        <Toaster />
      </body>
    </html>
  );
}
