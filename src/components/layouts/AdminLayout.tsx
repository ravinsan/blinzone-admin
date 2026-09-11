import { useState, type ReactNode } from "react";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import Footer from "./Footer";

type AdminLayoutProps = {
  children: ReactNode;
};

export default function AdminLayout({
  children,
}: AdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  const handleToggleMenu = (menu: string) => {
    setOpenMenu((current) =>
      current === menu ? null : menu
    );
  };

  const handleCollapse = () => {
    setSidebarCollapsed((current) => !current);
    setOpenMenu(null);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar
        collapsed={sidebarCollapsed}
        mobileOpen={sidebarOpen}
        openMenu={openMenu}
        onToggleMenu={handleToggleMenu}
        onCollapse={handleCollapse}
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