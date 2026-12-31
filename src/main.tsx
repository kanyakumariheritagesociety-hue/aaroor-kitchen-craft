import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

const root = document.getElementById("root")!;
const here = location.pathname.replace(/\/+$/, "") || "/";

// Ready-made pages are taken over as they are; anything else is drawn from scratch.
if (root.dataset.path === here && !location.search) hydrateRoot(root, <App />);
else createRoot(root).render(<App />);
