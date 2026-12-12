import { useCallback } from "react";
import { Plus, Trash2 } from "lucide-react";
import AsyncSelect, { type AsyncOption } from "@/components/ui/async-select";
import { categoryService } from "@/services/categoryService";
import type { VendorCategoryAssignment } from "@/types/vendor";

export type VendorCategorySelection = {
  id: number;
  categoryId: string;
  subcategoryId: string;
  categoryOption: AsyncOption | null;
  subcategoryOption: AsyncOption | null;
};

export const createEmptyVendorCategorySelection = (
  id: number,
): VendorCategorySelection => ({
  id,
  categoryId: "",
  subcategoryId: "",
  categoryOption: null,
  subcategoryOption: null,
});

export const createVendorCategorySelections = (
  assignments: VendorCategoryAssignment[] = [],
): VendorCategorySelection[] =>
  assignments.length > 0
    ? assignments.map((assignment, index) => ({
        id: index,
        categoryId: String(assignment.category_id),
        subcategoryId: assignment.subcategory_id
          ? String(assignment.subcategory_id)
          : "",
        categoryOption: assignment.category
          ? {
              value: String(assignment.category.id),
              label: assignment.category.name,
              data: assignment.category,
            }
          : null,
        subcategoryOption: assignment.subcategory
          ? {
              value: String(assignment.subcategory.id),
              label: assignment.subcategory.name,
              data: assignment.subcategory,
            }
          : null,
      }))
    : [createEmptyVendorCategorySelection(0)];

export const getVendorCategoryPayload = (
  selections: VendorCategorySelection[],
) => {
  const seen = new Set<string>();
  const result: { category_id: number; subcategory_id: number | null }[] = [];

  for (const selection of selections) {
    if (!selection.categoryId) continue;

    const categoryId = Number(selection.categoryId);
    const subcategoryId = selection.subcategoryId
      ? Number(selection.subcategoryId)
      : null;
    const pair = `${categoryId}:${subcategoryId ?? ""}`;

    if (seen.has(pair)) {
      return {
        error: "This category and subcategory combination is already selected.",
        categories: [],
      };
    }

    seen.add(pair);
    result.push({ category_id: categoryId, subcategory_id: subcategoryId });
  }

  return { error: "", categories: result };
};

export default function VendorCategoriesField({
  selections,
  onChange,
  disabled = false,
  error = "",
}: {
  selections: VendorCategorySelection[];
  onChange: (selections: VendorCategorySelection[]) => void;
  disabled?: boolean;
  error?: string;
}) {
  const loadCategoryOptions = useCallback(
    (query: string, page: number) => categoryService.getOptions(query, page),
    [],
  );
  const loadSubcategoryOptions = useCallback(
    async (categoryId: string, query: string, page: number) => {
      const { options, hasMore } =
        await categoryService.getSubCategoryOptions(categoryId, query, page);
      return {
        options: options.map((option) => ({
          value: option.value,
          label: option.label,
          data: option.data,
        })),
        hasMore,
      };
    },
    [],
  );

  const updateSelection = (
    id: number,
    update: Partial<VendorCategorySelection>,
  ) => {
    onChange(
      selections.map((selection) =>
        selection.id === id ? { ...selection, ...update } : selection,
      ),
    );
  };

  const addSelection = () => {
    const nextId =
      selections.reduce((maximum, selection) => Math.max(maximum, selection.id), -1) +
      1;
    onChange([...selections, createEmptyVendorCategorySelection(nextId)]);
  };

  const removeSelection = (id: number) => {
    onChange(selections.filter((selection) => selection.id !== id));
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-sm font-semibold text-slate-800">
            Categories &amp; Subcategories
          </h3>
        </div>
        <button
          type="button"
          onClick={addSelection}
          disabled={disabled}
          className="inline-flex items-center justify-center gap-2 self-start rounded-lg border border-blue-200 bg-white px-3 py-2 text-sm font-semibold text-blue-700 transition hover:border-blue-300 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50 sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          Add another
        </button>
      </div>

      {selections.length > 0 ? (
        <div className="mt-4 space-y-3">
          {selections.map((selection, index) => (
            <div
              key={selection.id}
              className="grid gap-3 rounded-xl border border-slate-200 bg-white p-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-end"
            >
              <div className="min-w-0">
                <p className="mb-2 text-xs font-medium text-slate-600">
                  Category {index + 1}
                </p>
                <AsyncSelect
                  value={selection.categoryId}
                  onChange={(value, option) => {
                    const categoryChanged = selection.categoryId !== value;
                    updateSelection(selection.id, {
                      categoryId: value,
                      categoryOption: option ?? null,
                      ...(categoryChanged
                        ? { subcategoryId: "", subcategoryOption: null }
                        : {}),
                    });
                  }}
                  loadOptions={loadCategoryOptions}
                  placeholder="Search or select category..."
                  searchPlaceholder="Type category name..."
                  initialSelectedOption={selection.categoryOption}
                />
              </div>

              <div className="min-w-0">
                <p className="mb-2 text-xs font-medium text-slate-600">
                  Subcategory <span className="font-normal text-slate-400">(optional)</span>
                </p>
                <AsyncSelect
                  key={`vendor-subcategory-${selection.id}-${selection.categoryId || "none"}`}
                  value={selection.subcategoryId}
                  onChange={(value, option) =>
                    updateSelection(selection.id, {
                      subcategoryId: value,
                      subcategoryOption: option ?? null,
                    })
                  }
                  loadOptions={(query, page) =>
                    loadSubcategoryOptions(
                      selection.categoryId,
                      query,
                      page,
                    )
                  }
                  disabled={disabled || !selection.categoryId}
                  placeholder={
                    selection.categoryId
                      ? "Search or select subcategory..."
                      : "Select a category first..."
                  }
                  searchPlaceholder="Type subcategory name..."
                  initialSelectedOption={selection.subcategoryOption}
                />
              </div>

              <button
                type="button"
                onClick={() => removeSelection(selection.id)}
                disabled={disabled}
                aria-label={`Remove category row ${index + 1}`}
                title="Remove this category"
                className="inline-flex h-10 w-10 items-center justify-center justify-self-end rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50 sm:mb-0.5"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-4 rounded-xl border border-dashed border-slate-300 bg-white px-4 py-6 text-center text-sm text-slate-500">
          No categories added yet.
        </p>
      )}

      {error && (
        <p className="mt-2 text-xs font-medium text-red-600" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
