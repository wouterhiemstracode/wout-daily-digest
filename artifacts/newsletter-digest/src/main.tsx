import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { startTimeIcon } from "./lib/time-icon";

startTimeIcon();

createRoot(document.getElementById("root")!).render(<App />);
