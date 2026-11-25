import React, { useState } from "react";
import { ImageIcon } from "lucide-react";

export interface ImageProps extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, "src"> {
  src?: string | null;
  alt?: string;
  className?: string;
  fallbackIcon?: React.ReactNode;
}

const resolveImageUrl = (path?: string | null): string | null => {
  if (!path || typeof path !== "string") return null;
  const trimmed = path.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }

  const baseUrl = (import.meta.env.VITE_API_BASE_URL || "http://localhost:8000")
    .replace(/\/api(\/admin)?\/?$/, "")
    .replace(/\/+$/, "");

  const cleanPath = trimmed.replace(/^\/+/, "").replace(/^storage\//, "");
  return `${baseUrl}/storage/${cleanPath}`;
};

export const Image: React.FC<ImageProps> = ({
  src,
  alt = "Image",
  className = "",
  fallbackIcon,
  ...props
}) => {
  const [hasError, setHasError] = useState(false);
  const resolvedSrc = resolveImageUrl(src);

  if (!resolvedSrc || hasError) {
    return (
      <div
        className={`flex items-center justify-center bg-slate-100 text-slate-400 ${className}`}
      >
        {fallbackIcon || <ImageIcon className="h-4 w-4" />}
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      className={className}
      onError={() => setHasError(true)}
      {...props}
    />
  );
};

export default Image;
