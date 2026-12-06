import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, RefreshCw } from "lucide-react";

import { pageService } from "@/services/pageService";
import type { Page } from "@/types/page";
import PageForm from "./Form";

export default function PageEdit() {
  const { id } = useParams<{ id: string }>();
  const [page, setPage] = useState<Page | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;
    const fetchPage = async () => {
      try {
        if (!id) throw new Error("Page ID is missing.");
        const result = await pageService.getById(id);
        if (!result) throw new Error("Page not found.");
        if (active) {
          setPage(result);
          setLoadError(null);
        }
      } catch (error: unknown) {
        console.error("Failed to load page:", error);
        const message =
          typeof error === "object" &&
          error !== null &&
          "message" in error &&
          typeof error.message === "string"
            ? error.message
            : "Failed to load page details.";
        if (active) setLoadError(message);
      } finally {
        if (active) setLoading(false);
      }
    };

    void fetchPage();
    return () => {
      active = false;
    };
  }, [id, retryCount]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }
  if (loadError || !page) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
        <h1 className="text-xl font-bold text-slate-800">Could not load page</h1>
        <p className="mt-2 text-sm text-red-600">{loadError || "Page not found."}</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            to="/pages"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Pages
          </Link>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setLoadError(null);
              setPage(null);
              setRetryCount((count) => count + 1);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <RefreshCw className="h-4 w-4" />
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <PageForm
      key={page.id}
      pageId={page.id}
      existingImage={page.image}
      initialValues={{
        title: page.title,
        slug: page.slug,
        description: page.description,
        short_description: page.short_description,
        long_description: page.long_description,
      }}
    />
  );
}
