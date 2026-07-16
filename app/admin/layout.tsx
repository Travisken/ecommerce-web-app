"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Menu, Bell, Search } from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import AdminSidebar from "../../components/admin/AdminSidebar";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading, isAdmin } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!loading && (!user || !isAdmin)) {
      router.replace("/");
    }
  }, [loading, user, isAdmin, router]);

  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  if (loading || !user || !isAdmin) {
    return (
      <div className="flex items-center justify-center min-h-screen text-ink/60">
        {loading ? "Loading..." : "Redirecting..."}
      </div>
    );
  }

  return (
    <div className="bg-sand min-h-screen">
      {/* Mobile Overlay */}

      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
        />
      )}

      {/* Sidebar */}

      <AdminSidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main */}

      <div className="lg:ml-64 flex flex-col min-h-screen">
        {/* Top Bar */}

        <header className="sticky top-0 z-30 bg-white border-b border-neutral-200 h-16 px-4 md:px-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              className="lg:hidden"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={24} />
            </button>

            <div>
              <h1 className="text-lg font-semibold text-ink">
                Admin Dashboard
              </h1>

              <p className="text-xs text-neutral-500">
                Manage your store
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Search */}

            <div className="hidden md:flex items-center bg-neutral-100 rounded-lg px-3 h-10 w-72">
              <Search
                size={16}
                className="text-neutral-500"
              />

              <input
                placeholder="Search..."
                className="bg-transparent outline-none flex-1 px-2 text-sm"
              />
            </div>

            <button className="relative h-10 w-10 rounded-lg hover:bg-neutral-100 flex items-center justify-center">
              <Bell size={18} />

              <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-red-500" />
            </button>

            <div className="flex items-center gap-3 pl-2">
              <div className="hidden sm:block text-right">
                <p className="text-sm font-medium">
                  {user.displayName || "Administrator"}
                </p>

                <p className="text-xs text-neutral-500">
                  {user.email}
                </p>
              </div>

              <div className="h-10 w-10 rounded-full bg-ink text-white flex items-center justify-center font-semibold">
                {(user.displayName || "A")
                  .charAt(0)
                  .toUpperCase()}
              </div>
            </div>
          </div>
        </header>

        {/* Content */}

        <main className="flex-1 p-4 md:p-6 lg:p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}