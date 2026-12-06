import { useLocation, useNavigate } from "react-router-dom";
import type { ElementType } from "react";

import {
  ChevronDown,
  ChevronRight,
  LayoutDashboard,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Tag,
  Users,
  Wrench,
  DollarSign,
  Ruler,
  Image,
  Globe,
  MapPin,
  Building2,
  Truck,
  Briefcase,
  Shield,
  Menu as MenuIcon,
  KeyRound,
  ClipboardList,
  UserRound,
  Store,
  CreditCard,
  FileText,
} from "lucide-react";

type SidebarProps = {
  collapsed: boolean;
  mobileOpen: boolean;
  openMenu: string | null;
  onToggleMenu: (menu: string) => void;
  onCollapse: () => void;
  onCloseMobile: () => void;
};

type ChildMenuItem = {
  label: string;
  path: string;
  icon: ElementType;
};

type MenuItem = {
  label: string;
  icon: ElementType;
  path?: string;
  children?: ChildMenuItem[];
};

const menuItems: MenuItem[] = [
  // ================= DASHBOARD =================
  {
    label: "Dashboard",
    icon: LayoutDashboard,
    path: "/dashboard",
  },

  // ================= MASTER =================
  {
    label: "Master",
    icon: Wrench,
    children: [
      {
        label: "Category",
        path: "/categories",
        icon: Tag,
      },
      {
        label: "Sub Category",
        path: "/sub-categories",
        icon: Tag,
      },
      {
        label: "Country",
        path: "/countries",
        icon: Globe,
      },
      {
        label: "State",
        path: "/states",
        icon: MapPin,
      },
      {
        label: "City",
        path: "/cities",
        icon: Building2,
      },
      {
        label: "Delivery Zone",
        path: "/delivery-zones",
        icon: Truck,
      },
      {
        label: "Price",
        path: "/prices",
        icon: DollarSign,
      },
      {
        label: "Unit",
        path: "/units",
        icon: Ruler,
      },
      {
        label: "Sliders",
        path: "/sliders",
        icon: Image,
      },
    ],
  },

  // ================= MANAGE USER =================
  {
    label: "Manage User",
    icon: Users,
    children: [
      {
        label: "User",
        path: "/users",
        icon: UserRound,
      },
      {
        label: "Roles",
        path: "/roles",
        icon: Shield,
      },
      {
        label: "Menus",
        path: "/menus",
        icon: MenuIcon,
      },
      {
        label: "Permissions",
        path: "/permissions",
        icon: KeyRound,
      },
    ],
  },

  // ================= MANAGE CMS =================
  {
    label: "Manage CMS",
    icon: Globe,
    children: [
      {
        label: "SEO",
        path: "/seo-pages",
        icon: Globe,
      },
      {
        label: "Pages",
        path: "/pages",
        icon: FileText,
      },
    ],
  },

  // ================= VENDORS =================
  {
    label: "Vendors",
    icon: Store,
    children: [
      {
        label: "All Vendors",
        path: "/vendors",
        icon: Users,
      },
      {
        label: "Vendor Addresses",
        path: "/vendor-addresses",
        icon: MapPin,
      },
      {
        label: "Bank Details",
        path: "/vendor-bank",
        icon: CreditCard,
      },
    ],
  },

  // ================= SERVICES =================
  {
    label: "Services",
    icon: Briefcase,
    path: "/services",
  },

  // ================= ENQUIRY =================
  {
    label: "Enquiry",
    icon: ClipboardList,
    path: "/enquiries",
  },

  // ================= CUSTOMER =================
  {
    label: "Customer",
    icon: UserRound,
    path: "/customers",
  },

  // ================= SETTING =================
  {
    label: "Setting",
    icon: Settings,
    children: [
      {
        label: "My Profile",
        path: "/settings/profile",
        icon: UserRound,
      },
      {
        label: "Change Password",
        path: "/change-password",
        icon: KeyRound,
      },
    ],
  },
];

export default function Sidebar({
  collapsed,
  mobileOpen,
  openMenu,
  onToggleMenu,
  onCollapse,
  onCloseMobile,
}: SidebarProps) {
  const navigate = useNavigate();
  const location = useLocation();

  // ================= NAVIGATE =================

  const handleNavigate = (path: string) => {
    navigate(path);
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

  const handleMenuClick = (item: MenuItem) => {
    // Single menu
    if (item.path) {
      handleNavigate(item.path);
      return;
    }

    // Dropdown menu
    if (item.children?.length) {
      onToggleMenu(item.label);
    }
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
                : "justify-between px-4"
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
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-emerald-500 text-white shadow-md">
              <Wrench className="h-5 w-5" />
            </div>

            {!collapsed && (
              <div className="text-left">
                <h1 className="text-lg font-bold text-slate-800">
                  Blinzone
                </h1>

                <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                  Admin Panel
                </p>
              </div>
            )}
          </button>

          {/* Collapse Button */}
          <button
            type="button"
            onClick={onCollapse}
            className="hidden rounded-lg p-2 text-slate-400 transition hover:bg-blue-50 hover:text-blue-600 lg:block"
            title={
              collapsed
                ? "Expand sidebar"
                : "Collapse sidebar"
            }
          >
            {collapsed ? (
              <PanelLeftOpen className="h-5 w-5" />
            ) : (
              <PanelLeftClose className="h-5 w-5" />
            )}
          </button>
        </div>

        {/* =====================================================
            MENU
        ====================================================== */}
        <div className="flex-1 overflow-y-auto overflow-x-visible p-3">
          <nav className="space-y-1">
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
                  key={item.label}
                  className="relative"
                >
                  {/* =================================================
                      MAIN MENU BUTTON
                  ================================================== */}
                  <button
                    type="button"
                    onClick={() =>
                      handleMenuClick(item)
                    }
                    className={`
                      group flex w-full items-center rounded-xl
                      text-sm font-medium
                      transition

                      ${
                        active
                          ? "bg-gradient-to-r from-blue-50 to-emerald-50 text-blue-600"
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
                              ? "text-blue-600"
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
                        {item.children?.map(
                          (child) => {
                            const ChildIcon =
                              child.icon;

                            const childActive =
                              isActive(
                                child.path
                              );

                            return (
                              <button
                                type="button"
                                key={child.path}
                                onClick={() =>
                                  handleNavigate(
                                    child.path
                                  )
                                }
                                className={`
                                  flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm transition

                                  ${
                                    childActive
                                      ? "bg-emerald-50 font-semibold text-emerald-600"
                                      : "text-slate-500 hover:bg-emerald-50 hover:text-emerald-600"
                                  }
                                `}
                              >
                                <ChildIcon className="h-4 w-4 shrink-0" />

                                <span>
                                  {child.label}
                                </span>
                              </button>
                            );
                          }
                        )}
                      </div>
                    )}

                  {/* =================================================
                      COLLAPSED FLOATING DROPDOWN
                  ================================================== */}
                  {collapsed &&
                    hasChildren &&
                    isOpen && (
                      <div
                        className="
                          absolute
                          left-[calc(100%+10px)]
                          top-0
                          z-[9999]
                          min-w-[220px]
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
                        {item.children?.map(
                          (child) => {
                            const ChildIcon =
                              child.icon;

                            const childActive =
                              isActive(
                                child.path
                              );

                            return (
                              <button
                                type="button"
                                key={child.path}
                                onClick={() =>
                                  handleNavigate(
                                    child.path
                                  )
                                }
                                className={`
                                  flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition

                                  ${
                                    childActive
                                      ? "bg-blue-50 font-semibold text-blue-600"
                                      : "text-slate-600 hover:bg-blue-50 hover:text-blue-600"
                                  }
                                `}
                              >
                                <ChildIcon className="h-4 w-4" />

                                <span>
                                  {child.label}
                                </span>
                              </button>
                            );
                          }
                        )}
                      </div>
                    )}
                </div>
              );
            })}
          </nav>
        </div>

        {/* =====================================================
            BOTTOM INFO
        ====================================================== */}
        {!collapsed && (
          <div className="border-t border-slate-100 p-4">
            <div className="rounded-xl bg-gradient-to-r from-blue-50 to-emerald-50 p-3">
              <p className="text-xs font-semibold text-slate-700">
                Blinzone Admin
              </p>

              <p className="mt-1 text-[11px] text-slate-500">
                Manage your marketplace easily.
              </p>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}