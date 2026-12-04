import { hydrateRoot } from "react-dom/client";
import { PageView } from "./page";
import { observeFilterHistory } from "./navigation";
import type { InitialPage } from "./types";
import "@/app/globals.css";

const root = document.getElementById("app");
const data = document.getElementById("page-data");
if (root && data?.textContent) {
  observeFilterHistory();
  hydrateRoot(root, <PageView {...JSON.parse(data.textContent) as InitialPage} />);
}
