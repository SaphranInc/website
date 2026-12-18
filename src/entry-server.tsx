import { renderToString } from "react-dom/server";
import App from "./app/App";
import type { InitialBlogData } from "./lib/routes";

export function render(url: string, initialBlogData?: InitialBlogData): string {
  return renderToString(<App initialPath={url} initialBlogData={initialBlogData} />);
}

export {
  STATIC_PAGES,
  PAGE_META,
  getPageHref,
  getRouteMeta,
  getStructuredData,
  sanitizePostContent,
  SITE_URL,
} from "./lib/routes";
export { MOCK_BLOG_POSTS } from "./lib/wp";
