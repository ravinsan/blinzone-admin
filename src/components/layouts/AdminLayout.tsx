import { useState, type ReactNode } from "react";
import { Navigate } from "react-router-dom";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import Footer from "./Footer";
import { authService } from "@/services/authService";

const SIDEBAR_COLLAPSED_KEY = "sidebar_collapsed";

const getInitialSidebarCollapsed = (): boolean => {
  try {
    return localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === "true";
  } catch {
    return false;
  }
};

type AdminLayoutProps = {
  children: ReactNode;
};

export default function AdminLayout({
  children,
}: AdminLayoutProps) {
  if (!authService.isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(
    getInitialSidebarCollapsed
  );
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  const handleToggleMenu = (menu: string) => {
    setOpenMenu((current) =>
      current === menu ? null : menu
    );
  };

  const handleCollapse = () => {
    setSidebarCollapsed((current) => {
      const next = !current;
      try {
        localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(next));
      } catch {
        // Ignore storage errors if unavailable
      }
      return next;
    });
    setOpenMenu(null);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar
        collapsed={sidebarCollapsed}
        mobileOpen={sidebarOpen}
        openMenu={openMenu}
        onToggleMenu={handleToggleMenu}
        onCloseMobile={() => setSidebarOpen(false)}
      />

      <div
        className={`
          min-h-screen
          transition-all duration-300
          ${sidebarCollapsed ? "lg:pl-20" : "lg:pl-72"}
        `}
      >
        <Topbar
          sidebarCollapsed={sidebarCollapsed}
          onToggleCollapse={handleCollapse}
          onOpenMobileSidebar={() => setSidebarOpen(true)}
        />

        <main className="min-h-[calc(100vh-144px)] p-4 sm:p-6">
          {children}
        </main>

        <Footer />
      </div>
    </div>
  );
}