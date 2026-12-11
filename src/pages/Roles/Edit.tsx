import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save, Shield } from "lucide-react";
import Swal from "sweetalert2";
import { permissionService } from "@/services/permissionService";
import { isSuperAdminRole, roleService } from "@/services/roleService";
import type { Permission } from "@/types/permission";
import type { Role } from "@/types/role";

interface SubMenuPermissionGroup {
  id: number;
  name: string;
  permissions: Permission[];
}

interface MenuPermissionGroup {
  id: number;
  name: string;
  permissions: Permission[];
  subMenus: SubMenuPermissionGroup[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function buildPermissionTree(permissions: Permission[]): MenuPermissionGroup[] {
  const menus = new Map<number, MenuPermissionGroup>();

  permissions.forEach((permission) => {
    const menuId = permission.menu?.id || permission.menu_id;
    if (!menuId) return;

    let menu = menus.get(menuId);
    if (!menu) {
      menu = {
        id: menuId,
        name: permission.menu?.name || `Menu ${menuId}`,
        permissions: [],
        subMenus: [],
      };
      menus.set(menuId, menu);
    }

    const subMenuId = permission.subMenu?.id || permission.sub_menu_id;
    if (!subMenuId) {
      menu.permissions.push(permission);
      return;
    }

    let subMenu = menu.subMenus.find((item) => item.id === subMenuId);
    if (!subMenu) {
      subMenu = {
        id: subMenuId,
        name: permission.subMenu?.name || `Submenu ${subMenuId}`,
        permissions: [],
      };
      menu.subMenus.push(subMenu);
    }
    subMenu.permissions.push(permission);
  });

  return Array.from(menus.values());
}

function getPermissionId(value: unknown): number | null {
  if (typeof value === "number" || typeof value === "string") {
    const id = Number(value);
    return Number.isFinite(id) && id > 0 ? id : null;
  }
  if (!isRecord(value)) return null;

  const idValue = value.id ?? value.permission_id ?? value.permissionId;
  if (typeof idValue !== "number" && typeof idValue !== "string") return null;
  const id = Number(idValue);
  return Number.isFinite(id) && id > 0 ? id : null;
}

function IndeterminateCheckbox({
  checked,
  indeterminate = false,
  onChange,
  label,
  className = "",
}: {
  checked: boolean;
  indeterminate?: boolean;
  onChange: () => void;
  label: string;
  className?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.indeterminate = indeterminate;
    }
  }, [indeterminate]);

  return (
    <label className={`flex cursor-pointer items-center gap-2 ${className}`}>
      <input
        ref={inputRef}
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
      />
      <span>{label}</span>
    </label>
  );
}

export default function RoleEdit() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [availableRoles, setAvailableRoles] = useState<Role[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [selectedRoleLevels, setSelectedRoleLevels] = useState<string[]>([]);
  const [selectedPermissionIds, setSelectedPermissionIds] = useState<number[]>([]);
  const [roleName, setRoleName] = useState("");

  const [loadingOptions, setLoadingOptions] = useState(Boolean(id));
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!id) return;

    Promise.all([
      roleService.getById(id),
      roleService.getAll({ per_page: Number.MAX_SAFE_INTEGER }),
      permissionService.getAll({ per_page: Number.MAX_SAFE_INTEGER }),
    ])
      .then(([roleData, rolesResponse, permissionsResponse]) => {
        if (!roleData.role) {
          Swal.fire({
            title: "Not Found",
            text: "Role details could not be found.",
            icon: "error",
            confirmButtonColor: "#2563eb",
          }).then(() => navigate("/roles"));
          return;
        }

        if (isSuperAdminRole(roleData.role)) {
          Swal.fire({
            title: "Access Restricted",
            text: "The Super Admin role cannot be edited.",
            icon: "warning",
            confirmButtonColor: "#2563eb",
          }).then(() => navigate("/roles"));
          return;
        }

        const currentRoleId = Number(id);
        const roles = roleData.allRoles.length > 0
          ? roleData.allRoles
          : rolesResponse.data;
        setRoleName(roleData.role.name || "");
        setAvailableRoles(roles.filter((role) => role.id !== currentRoleId));
        setPermissions(permissionsResponse.data);
        setSelectedRoleLevels(
          roleData.role.role_level
            ? String(roleData.role.role_level)
                .split(",")
                .map((level) => level.trim())
                .filter((level) => level && Number(level) !== currentRoleId)
            : [],
        );
        const selectedPermissionIds = new Set(
          roleData.checkedPermissions
            .map(getPermissionId)
            .filter((permissionId): permissionId is number => permissionId !== null),
        );
        const selectedMenuIds = new Set(
          roleData.roleMenus
            .map(Number)
            .filter((menuId) => Number.isFinite(menuId)),
        );

        permissionsResponse.data.forEach((permission) => {
          const menuId = permission.menu?.id || permission.menu_id;
          if (
            selectedMenuIds.has(menuId) ||
            (permission.sub_menu_id !== null &&
              permission.sub_menu_id !== undefined &&
              selectedMenuIds.has(permission.sub_menu_id))
          ) {
            selectedPermissionIds.add(permission.id);
          }
        });

        setSelectedPermissionIds(Array.from(selectedPermissionIds));
      })
      .catch((error: unknown) => {
        console.error("Failed to load role and permission options:", error);
        const message =
          isRecord(error) && typeof error.message === "string"
            ? error.message
            : "Failed to load role details.";
        Swal.fire({
          title: "Error",
          text: message,
          icon: "error",
          confirmButtonColor: "#2563eb",
        }).then(() => navigate("/roles"));
      })
      .finally(() => setLoadingOptions(false));
  }, [id, navigate]);

  const permissionTree = useMemo(
    () => buildPermissionTree(permissions),
    [permissions],
  );
  const allPermissionIds = useMemo(
    () => permissions.map((permission) => permission.id),
    [permissions],
  );
  const selectedPermissionSet = useMemo(
    () => new Set(selectedPermissionIds),
    [selectedPermissionIds],
  );

  const isGroupChecked = (permissionIds: number[]) =>
    permissionIds.length > 0 &&
    permissionIds.every((permissionId) => selectedPermissionSet.has(permissionId));

  const isGroupIndeterminate = (permissionIds: number[]) => {
    const selectedCount = permissionIds.filter((permissionId) =>
      selectedPermissionSet.has(permissionId),
    ).length;
    return selectedCount > 0 && selectedCount < permissionIds.length;
  };

  const togglePermissions = (permissionIds: number[]) => {
    const shouldSelect = !isGroupChecked(permissionIds);
    setSelectedPermissionIds((current) => {
      const next = new Set(current);
      permissionIds.forEach((permissionId) => {
        if (shouldSelect) next.add(permissionId);
        else next.delete(permissionId);
      });
      return Array.from(next);
    });
  };

  const toggleRoleLevel = (levelId: string) => {
    setSelectedRoleLevels((current) =>
      current.includes(levelId)
        ? current.filter((roleId) => roleId !== levelId)
        : [...current, levelId],
    );
  };

  const validate = () => {
    const nextErrors: Record<string, string> = {};
    if (!roleName.trim()) nextErrors.role = "Role name is required.";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!id || !validate()) return;

    const selectedPermissions = new Set(selectedPermissionIds);
    const selectedMenus = permissionTree
      .filter((menu) =>
        [...menu.permissions, ...menu.subMenus.flatMap((subMenu) => subMenu.permissions)]
          .some((permission) => selectedPermissions.has(permission.id)),
      )
      .map((menu) => menu.id);
    const selectedSubMenus = permissionTree.flatMap((menu) =>
      menu.subMenus
        .filter((subMenu) =>
          subMenu.permissions.some((permission) =>
            selectedPermissions.has(permission.id),
          ),
        )
        .map((subMenu) => subMenu.id),
    );

    setSubmitting(true);
    try {
      await roleService.update(id, {
        role: roleName.trim(),
        role_level: selectedRoleLevels,
        menu: selectedMenus,
        subMenu: selectedSubMenus,
        permission: selectedPermissionIds,
      });

      await Swal.fire({
        title: "Updated!",
        text: "Role has been updated successfully.",
        icon: "success",
        confirmButtonColor: "#2563eb",
      });

      navigate("/roles");
    } catch (error: unknown) {
      console.error(error);
      const errorRecord = isRecord(error) ? error : {};
      const response = isRecord(errorRecord.response) ? errorRecord.response : {};
      const responseData = isRecord(response.data) ? response.data : {};
      const apiErrors = isRecord(errorRecord.errors)
        ? errorRecord.errors
        : isRecord(responseData.errors)
          ? responseData.errors
          : null;

      if (apiErrors) {
        const flat: Record<string, string> = {};
        Object.keys(apiErrors).forEach((key) => {
          const value = apiErrors[key];
          flat[key] = Array.isArray(value)
            ? String(value[0] || "")
            : typeof value === "string"
              ? value
              : "";
        });
        setErrors(flat);
      } else {
        const message =
          typeof responseData.message === "string"
            ? responseData.message
            : typeof errorRecord.message === "string"
              ? errorRecord.message
              : "Failed to update role.";
        Swal.fire({
          title: "Error",
          text: message,
          icon: "error",
          confirmButtonColor: "#2563eb",
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700">
              Manage User
            </span>
            <span className="text-slate-300">/</span>
            <span className="text-xs font-medium text-slate-500">Roles</span>
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Edit Role
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/roles"
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Roles
          </Link>
          <button
            type="submit"
            form="role-form"
            disabled={submitting || loadingOptions}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {submitting ? "Updating..." : "Update Role"}
          </button>
        </div>
      </div>

      <form
        id="role-form"
        onSubmit={handleSubmit}
        noValidate
        className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
      >
        <div className="border-b border-slate-200 p-6">
          {loadingOptions ? (
            <p className="text-sm text-slate-500">Loading role details...</p>
          ) : (
            <div className="grid gap-6 lg:grid-cols-2">
              <div>
                <label
                  htmlFor="role"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Role Name <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Shield className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="role"
                    type="text"
                    value={roleName}
                    onChange={(event) => {
                      setRoleName(event.target.value);
                      setErrors((current) => ({ ...current, role: "" }));
                    }}
                    placeholder="e.g. Manager, Support Specialist, Auditor"
                    className={`h-11 w-full rounded-xl border bg-white pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 ${
                      errors.role
                        ? "border-red-400 ring-2 ring-red-100"
                        : "border-slate-200"
                    }`}
                  />
                </div>
                {errors.role && (
                  <p className="mt-1 text-xs text-red-500">{errors.role}</p>
                )}
              </div>

              <fieldset>
                <legend className="mb-2 text-sm font-medium text-slate-700">
                  Role Level
                </legend>
                {availableRoles.length > 0 ? (
                  <div className="flex flex-wrap gap-3">
                    {availableRoles.map((role) => {
                      const isSelected = selectedRoleLevels.includes(String(role.id));
                      return (
                        <label
                          key={role.id}
                          className={`inline-flex cursor-pointer items-center gap-3 rounded-lg border px-3.5 py-2.5 text-sm font-medium transition ${
                            isSelected
                              ? "border-blue-300 bg-blue-50 text-blue-800"
                              : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleRoleLevel(String(role.id))}
                            className="h-4 w-4 shrink-0 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                          />
                          <span>{role.name}</span>
                        </label>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500">No roles available.</p>
                )}
              </fieldset>
            </div>
          )}
        </div>

        <section aria-labelledby="permissions-heading">
          <div className="flex flex-col gap-3 border-b border-slate-200 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
            <h2
              id="permissions-heading"
              className="font-semibold text-slate-800"
            >
              Permissions
            </h2>
            <IndeterminateCheckbox
              checked={isGroupChecked(allPermissionIds)}
              indeterminate={isGroupIndeterminate(allPermissionIds)}
              onChange={() => togglePermissions(allPermissionIds)}
              label="Select all permissions"
              className="text-sm font-medium text-slate-700"
            />
          </div>

          {loadingOptions ? (
            <p className="p-6 text-sm text-slate-500">
              Loading menus and permissions...
            </p>
          ) : permissionTree.length > 0 ? (
            <div className="space-y-4 bg-slate-50/70 p-4 sm:p-6">
              {permissionTree.map((menu) => {
                const menuPermissions = [
                  ...menu.permissions,
                  ...menu.subMenus.flatMap((subMenu) => subMenu.permissions),
                ];
                const menuPermissionIds = menuPermissions.map(
                  (permission) => permission.id,
                );

                return (
                  <section
                    key={menu.id}
                    className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
                  >
                    <div className="border-b border-slate-200 bg-slate-50 px-4 py-3 sm:px-5">
                      <IndeterminateCheckbox
                        checked={isGroupChecked(menuPermissionIds)}
                        indeterminate={isGroupIndeterminate(menuPermissionIds)}
                        onChange={() => togglePermissions(menuPermissionIds)}
                        label={menu.name}
                        className="text-base font-semibold text-slate-900"
                      />
                    </div>

                    <div className="space-y-4 px-4 py-4 sm:px-6">
                      {menu.subMenus.map((subMenu) => {
                        const subMenuPermissionIds = subMenu.permissions.map(
                          (permission) => permission.id,
                        );

                        return (
                          <div
                            key={subMenu.id}
                            className="ml-2 border-l-2 border-blue-100 pl-4 sm:ml-4 sm:pl-5"
                          >
                            <div className="rounded-lg border border-slate-200 bg-white p-3 sm:p-4">
                              <IndeterminateCheckbox
                                checked={isGroupChecked(subMenuPermissionIds)}
                                indeterminate={isGroupIndeterminate(subMenuPermissionIds)}
                                onChange={() => togglePermissions(subMenuPermissionIds)}
                                label={subMenu.name}
                                className="text-sm font-semibold text-slate-800"
                              />
                              <div className="ml-6 mt-3 grid gap-x-5 gap-y-3 border-t border-slate-100 pt-3 sm:grid-cols-2 xl:grid-cols-3">
                                {subMenu.permissions.map((permission) => (
                                  <label
                                    key={permission.id}
                                    className="flex cursor-pointer items-start gap-2 text-sm text-slate-700"
                                  >
                                    <input
                                      type="checkbox"
                                      checked={selectedPermissionSet.has(permission.id)}
                                      onChange={() =>
                                        togglePermissions([permission.id])
                                      }
                                      className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                                    />
                                    <span>{permission.name}</span>
                                  </label>
                                ))}
                              </div>
                            </div>
                          </div>
                        );
                      })}

                      {menu.permissions.length > 0 && (
                        <div className="ml-2 border-l-2 border-blue-100 pl-4 sm:ml-4 sm:pl-5">
                          <div className="rounded-lg border border-slate-200 bg-white p-3 sm:p-4">
                            {menu.subMenus.length > 0 && (
                              <p className="mb-3 text-sm font-semibold text-slate-800">
                                Menu permissions
                              </p>
                            )}
                            <div className="grid gap-x-5 gap-y-3 sm:grid-cols-2 xl:grid-cols-3">
                              {menu.permissions.map((permission) => (
                                <label
                                  key={permission.id}
                                  className="flex cursor-pointer items-start gap-2 text-sm text-slate-700"
                                >
                                  <input
                                    type="checkbox"
                                    checked={selectedPermissionSet.has(permission.id)}
                                    onChange={() =>
                                      togglePermissions([permission.id])
                                    }
                                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                                  />
                                  <span>{permission.name}</span>
                                </label>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </section>
                );
              })}
            </div>
          ) : (
            <p className="p-6 text-sm text-slate-500">
              No menu permissions are available.
            </p>
          )}
        </section>

        <div className="flex items-center justify-end gap-3 border-t border-slate-100 bg-slate-50/50 px-6 py-4">
          <Link
            to="/roles"
            className="cursor-pointer rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting || loadingOptions}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {submitting ? "Updating..." : "Update Role"}
          </button>
        </div>
      </form>
    </div>
  );
}
