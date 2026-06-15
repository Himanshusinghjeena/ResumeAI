import api from "./api";
import { retryAiCall } from "@/utils/retry";

export const aiParseResume = async (resumeText: string) => {
  return retryAiCall(
    () => api.post("/ai/parse-resume", { resumeText }).then((r) => r.data.data),
    "Resume parsing",
  );
};