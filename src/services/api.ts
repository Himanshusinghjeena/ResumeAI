import axios from "axios";
import { toast } from "@/components/ui/Toast";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

// Dedupe: avoid stacking multiple network-error toasts at once
let showingNetworkToast = false;

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Network error (no response = server unreachable, CORS block, DNS failure, etc.)
    if (!error.response) {
      // Skip if the retry layer is already handling it (AI endpoints)
      const url = error?.config?.url || "";
      const isAiEndpoint = url.includes("/ai/");

      if (!isAiEndpoint && !showingNetworkToast) {
        showingNetworkToast = true;
        toast.error(
          "Unable to connect to the server. Please check your internet connection and try again.",
          8000,
        );
        // Reset after a few seconds so future distinct errors can show again
        setTimeout(() => { showingNetworkToast = false; }, 10000);
      }
    }

    return Promise.reject(error);
  },
);

api.interceptors.request.use(
  (config) => {
    const token =
      JSON.parse(
        localStorage.getItem(
          "resume-analyzer-storage"
        ) || "{}"
      )?.state?.token;

    if (token) {
      config.headers.Authorization =
        `Bearer ${token}`;
    }

    return config;
  }
);


export default api;