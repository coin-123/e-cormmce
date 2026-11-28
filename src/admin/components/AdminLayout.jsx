
import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import AdminSidebar from "./AdminSidebar";

function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const pageTitles = {
    "/admin": "Dashboard Overview",
    "/admin/products": "Manage Products",
    "/admin/orders": "Manage Orders",
    "/admin/customers": "Manage Customers",
  };

  const pageTitle = pageTitles[location.pathname] || "Admin Dashboard";

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">

      {/* Sidebar */}
      <AdminSidebar
        isOpen={sidebarOpen}
        closeSidebar={() => setSidebarOpen(false)}
      />

      {/* Main workspace */}
      <div className="min-w-0 flex-1">

        {/* Top navigation */}
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-8">

          <div className="flex items-center gap-4">

            {/* Mobile menu button */}
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open sidebar"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>

            <div>
              <h1 className="text-lg font-bold text-slate-800 sm:text-xl">
                {pageTitle}
              </h1>

              <p className="hidden text-xs text-slate-500 sm:block">
                Manage your e-commerce store
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden text-sm font-medium text-slate-600 sm:block">
              Admin Panel
            </span>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
              A
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="p-5 sm:p-8">
          <Outlet />
        </main>

      </div>
    </div>
  );
}

export default AdminLayout;
