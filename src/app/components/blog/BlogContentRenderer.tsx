import React from "react";
import { sanitizePostContent } from "../../../lib/routes";

interface BlogContentRendererProps {
  content: string;
  className?: string;
}

export const BlogContentRenderer: React.FC<BlogContentRendererProps> = ({
  content,
  className = "",
}) => {
  const cleanContent = sanitizePostContent(content);
  if (!cleanContent) return null;

  return (
    <div
      className={`wp-content-prose ${className}`}
      dangerouslySetInnerHTML={{ __html: cleanContent }}
    />
  );
};
