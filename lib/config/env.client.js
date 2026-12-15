import { z } from "zod";

export const clientEnvSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.string().default("https://dreamsolutions.in"),
  NEXT_PUBLIC_DEMO_MODE: z
    .enum(["true", "false"])
    .optional()
    .default("false"),
});

export function parseClientEnv() {
  const raw = {
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL || "https://dreamsolutions.in",
    NEXT_PUBLIC_DEMO_MODE: process.env.NEXT_PUBLIC_DEMO_MODE === "true" ? "true" : "false",
  };
  const parsed = clientEnvSchema.safeParse(raw);
  return parsed.success ? parsed.data : raw;
}

export const envClient = parseClientEnv();
export const isDemoMode = envClient.NEXT_PUBLIC_DEMO_MODE === "true";
export default envClient;
