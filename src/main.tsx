import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./app/App.tsx";
import type { InitialBlogData } from "./lib/routes";
import "./styles/index.css";

function readInitialBlogData(): InitialBlogData | undefined {
  const el = document.getElementById("__SAPHRAN_DATA__");
  if (!el?.textContent) return undefined;
  try {
    return JSON.parse(el.textContent) as InitialBlogData;
  } catch {
    return undefined;
  }
}

const rootEl = document.getElementById("root")!;
const initialBlogData = readInitialBlogData();

if (rootEl.innerHTML.trim().length > 0) {
  hydrateRoot(rootEl, <App initialBlogData={initialBlogData} />);
} else {
  createRoot(rootEl).render(<App initialBlogData={initialBlogData} />);
}
