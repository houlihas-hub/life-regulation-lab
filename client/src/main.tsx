import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { initializeApp } from "./lib/app-init";

const initResult = initializeApp();

if (!initResult.storageValid && initResult.issues.length > 0) {
  console.warn("Storage issues detected:", initResult.issues);
}

createRoot(document.getElementById("root")!).render(<App />);
