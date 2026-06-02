const requiredVars = ["DATABASE_URL", "ADMIN_PASSWORD"] as const;

export function validateEnv(): void {
  const missing = requiredVars.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    const msg = `缺少环境变量: ${missing.join(", ")}`;
    if (process.env.NODE_ENV === "production") {
      throw new Error(msg);
    } else {
      console.warn(`⚠ ${msg}`);
    }
  }
}
