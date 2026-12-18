import {
  useEffect,
  useRef,
  useState,
  type ElementType,
  type MouseEvent,
} from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";

import {
  Building2,
  Briefcase,
  ChevronDown,
  ChevronRight,
  Circle,
  ClipboardList,
  CreditCard,
  DollarSign,
  FileText,
  Globe,
  Image,
  KeyRound,
  LayoutDashboard,
  MapPin,
  Menu as MenuIcon,
  Ruler,
  Settings,
  Shield,
  Store,
  Tag,
  Truck,
  UserRound,
  Users,
  Wrench,
} from "lucide-react";
import { menuService } from "@/services/menuService";

type SidebarProps = {
  collapsed: boolean;
  mobileOpen: boolean;
  openMenu: string | null;
  onToggleMenu: (menu: string) => void;
  onCloseMobile: () => void;
};

type ChildMenuItem = {
  id: number;
  label: string;
  path: string;
  icon: ElementType;
};

type MenuItem = {
  id: number;
  label: string;
  icon: ElementType;
  path?: string;
  children: ChildMenuItem[];
};

const iconByName: Record<string, ElementType> = {
  Building2,
  Briefcase,
  ClipboardList,
  CreditCard,
  DollarSign,
  FileText,
  Globe,
  Image,
  KeyRound,
  LayoutDashboard,
  MapPin,
  MenuIcon,
  Ruler,
  Settings,
  Shield,
  Store,
  Tag,
  Truck,
  UserRound,
  Users,
  Wrench,
};

const getIcon = (name: string | null) =>
  (name && iconByName[name]) || Circle;

export default function Sidebar({
  collapsed,
  mobileOpen,
  openMenu,
  onToggleMenu,
  onCloseMobile,
}: SidebarProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [menuLoading, setMenuLoading] = useState(true);
  const [menuError, setMenuError] = useState("");
  const [popoverAnchor, setPopoverAnchor] = useState<{
    label: string;
    top: number;
    left: number;
  } | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let active = true;

    menuService
      .getSidebarMenus()
      .then((menus) => {
        if (!active) return;
        setMenuItems(
          menus.map((menu) => ({
            id: menu.id,
            label: menu.name,
            icon: getIcon(menu.icon_name),
            path:
              menu.sub_menus.length === 0 && menu.url !== "#"
                ? menu.url
                : undefined,
            children: menu.sub_menus.map((subMenu) => ({
              id: subMenu.id,
              label: subMenu.name,
              path: subMenu.url,
              icon: getIcon(subMenu.icon_name),
            })),
          })),
        );
      })
      .catch((error: unknown) => {
        console.error("Failed to load sidebar menus:", error);
        if (!active) return;
        setMenuError(
          error instanceof Error
            ? error.message
            : "Failed to load navigation menu.",
        );
      })
      .finally(() => {
        if (active) setMenuLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!collapsed) {
      setPopoverAnchor(null);
    }
  }, [collapsed]);

  useEffect(() => {
    if (!collapsed || !openMenu) return;

    const closePopover = () => {
      setPopoverAnchor(null);
      onToggleMenu(openMenu);
    };

    const handleClickOutside = (event: globalThis.MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        popoverRef.current?.contains(target) ||
        target?.closest("[data-sidebar-menu-trigger='true']")
      ) {
        return;
      }
      closePopover();
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closePopover();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", closePopover);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", closePopover);
    };
  }, [collapsed, openMenu, onToggleMenu]);

  // ================= NAVIGATE =================

  const handleNavigate = (path: string) => {
    navigate(path);
    if (collapsed && openMenu) {
      setPopoverAnchor(null);
      onToggleMenu(openMenu);
    }
    onCloseMobile();
  };

  // ================= ACTIVE ROUTE =================

  const isActive = (path: string) => {
    if (path === "/dashboard") {
      return location.pathname === "/dashboard";
    }

    return (
      location.pathname === path ||
      location.pathname.startsWith(`${path}/`)
    );
  };

  // ================= ACTIVE CHILD =================

  const hasActiveChild = (item: MenuItem) => {
    if (!item.children) {
      return false;
    }

    return item.children.some((child) =>
      isActive(child.path)
    );
  };

  // ================= MENU CLICK =================

  const handleMenuClick = (
    item: MenuItem,
    event: MouseEvent<HTMLButtonElement>
  ) => {
    // Dropdown menu
    if (item.children?.length) {
      if (collapsed) {
        const rect = event.currentTarget.getBoundingClientRect();
        const estimatedHeight = Math.min(
          56 + item.children.length * 42,
          window.innerHeight - 32
        );
        const maxTop = Math.max(16, window.innerHeight - estimatedHeight - 16);
        setPopoverAnchor({
          label: item.label,
          top: Math.max(16, Math.min(rect.top, maxTop)),
          left: rect.right + 10,
        });
      }
      onToggleMenu(item.label);
      return;
    }

    // Single menu
    if (item.path) {
      handleNavigate(item.path);
    }
  };

  const renderChildMenuItem = (
    child: ChildMenuItem,
    variant: "expanded" | "popover"
  ) => {
    const ChildIcon = child.icon;
    const childActive = isActive(child.path);
    const isPopover = variant === "popover";

    const stateClass = childActive
      ? isPopover
        ? "bg-blue-50 font-semibold text-blue-600"
        : "bg-orange-50 font-semibold text-orange-700"
      : isPopover
        ? "text-slate-600 hover:bg-blue-50 hover:text-blue-600"
        : "text-slate-500 hover:bg-orange-50 hover:text-orange-700";

    return (
      <button
        type="button"
        key={child.id}
        onClick={() => handleNavigate(child.path)}
        className={`
          flex w-full items-center ${isPopover ? "gap-3" : "gap-2"} rounded-lg px-3 py-2.5 text-left text-sm transition
          ${stateClass}
        `}
      >
        <ChildIcon className="h-4 w-4 shrink-0" />
        <span>{child.label}</span>
      </button>
    );
  };

  return (
    <>
      {/* =====================================================
          MOBILE OVERLAY
      ====================================================== */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      {/* =====================================================
          SIDEBAR
      ====================================================== */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50
          flex flex-col
          border-r border-slate-200
          bg-white
          shadow-xl shadow-blue-100/40
          transition-all duration-300
          lg:translate-x-0

          ${collapsed ? "lg:w-20" : "lg:w-72"}

          ${
            mobileOpen
              ? "translate-x-0 w-72"
              : "-translate-x-full w-72"
          }
        `}
      >
        {/* =====================================================
            LOGO
        ====================================================== */}
        <div
          className={`
            flex h-20 shrink-0 items-center
            border-b border-slate-100

            ${
              collapsed
                ? "justify-center px-3"
                : "justify-start px-5"
            }
          `}
        >
          {/* Logo */}
          <button
            type="button"
            onClick={() =>
              handleNavigate("/dashboard")
            }
            className="flex items-center gap-3"
          >
            {collapsed ? (
              <img
                src="/favicon.png"
                alt="Blinzone logo"
                className="h-8 w-8 shrink-0 object-contain"
              />
            ) : (
              <img
                src="/blinzone.png"
                alt="Blinzone"
                className="h-8 w-auto max-w-full object-contain"
              />
            )}
          </button>
        </div>

        {/* =====================================================
            MENU
        ====================================================== */}
        <div
          className="flex-1 overflow-y-auto overflow-x-hidden p-3"
          onScroll={() => {
            if (collapsed && openMenu) {
              setPopoverAnchor(null);
              onToggleMenu(openMenu);
            }
          }}
        >
          <nav className="space-y-1">
            {menuLoading && (
              <p className="px-3 py-2 text-xs text-slate-400">
                Loading navigation...
              </p>
            )}
            {menuError && (
              <p role="alert" className="px-3 py-2 text-xs text-red-600">
                {menuError}
              </p>
            )}
            {menuItems.map((item) => {
              const Icon = item.icon;

              const hasChildren =
                Boolean(item.children?.length);

              const isOpen =
                openMenu === item.label;

              const active =
                (item.path
                  ? isActive(item.path)
                  : false) ||
                hasActiveChild(item);

              return (
                <div
                  key={item.id}
                  className="relative"
                >
                  {/* =================================================
                      MAIN MENU BUTTON
                  ================================================== */}
                  <button
                    type="button"
                    data-sidebar-menu-trigger="true"
                    onClick={(event) => handleMenuClick(item, event)}
                    className={`
                      group flex w-full items-center rounded-xl
                      text-sm font-medium
                      transition

                      ${
                        active
                          ? "bg-gradient-to-r from-blue-50 to-orange-50 text-blue-800"
                          : "text-slate-600 hover:bg-blue-50 hover:text-blue-600"
                      }

                      ${
                        collapsed
                          ? "justify-center px-2 py-3"
                          : "justify-between px-3 py-3"
                      }
                    `}
                    title={
                      collapsed
                        ? item.label
                        : undefined
                    }
                  >
                    {/* Icon + Label */}
                    <span className="flex items-center gap-3">
                      <Icon
                        className={`
                          h-5 w-5 shrink-0

                          ${
                            active
                              ? "text-orange-600"
                              : "text-slate-500"
                          }
                        `}
                      />

                      {!collapsed && (
                        <span>{item.label}</span>
                      )}
                    </span>

                    {/* Dropdown Arrow */}
                    {!collapsed && hasChildren && (
                      <>
                        {isOpen ? (
                          <ChevronDown className="h-4 w-4" />
                        ) : (
                          <ChevronRight className="h-4 w-4" />
                        )}
                      </>
                    )}
                  </button>

                  {/* =================================================
                      EXPANDED DROPDOWN
                  ================================================== */}
                  {!collapsed &&
                    hasChildren &&
                    isOpen && (
                      <div className="ml-5 mt-1 space-y-1 border-l-2 border-blue-100 pl-4">
                        {item.children?.map((child) =>
                          renderChildMenuItem(child, "expanded")
                        )}
                      </div>
                    )}

                  {/* =================================================
                      COLLAPSED FLOATING DROPDOWN (PORTAL)
                  ================================================== */}
                  {collapsed &&
                    hasChildren &&
                    isOpen &&
                    popoverAnchor?.label === item.label &&
                    createPortal(
                      <div
                        ref={popoverRef}
                        style={{
                          top: popoverAnchor.top,
                          left: popoverAnchor.left,
                        }}
                        className="
                          fixed
                          z-[9999]
                          max-h-[calc(100vh-32px)]
                          min-w-[220px]
                          overflow-y-auto
                          rounded-xl
                          border border-slate-200
                          bg-white
                          p-2
                          shadow-2xl
                        "
                      >
                        {/* Dropdown Title */}
                        <div className="mb-1 border-b border-slate-100 px-3 py-2">
                          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                            {item.label}
                          </p>
                        </div>

                        {/* Dropdown Items */}
                        {item.children?.map((child) =>
                          renderChildMenuItem(child, "popover")
                        )}
                      </div>,
                      document.body
                    )}
                </div>
              );
            })}
          </nav>
        </div>
      </aside>
    </>
  );
}