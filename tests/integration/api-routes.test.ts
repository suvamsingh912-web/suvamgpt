import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("API Route Files Exist", () => {
  const routeFiles = [
    "src/app/api/auth/[...nextauth]/route.ts",
    "src/app/api/auth/signup/route.ts",
    "src/app/api/chat/route.ts",
    "src/app/api/files/upload/route.ts",
    "src/app/api/memory/route.ts",
    "src/app/api/search/route.ts",
    "src/app/api/images/generate/route.ts",
    "src/app/api/agents/route.ts",
    "src/app/api/admin/stats/route.ts",
  ];

  routeFiles.forEach((routePath) => {
    it(`Route file exists: ${routePath}`, () => {
      const fullPath = path.resolve(routePath);
      expect(fs.existsSync(fullPath)).toBe(true);
    });
  });
});

describe("Page Files Exist", () => {
  const pageFiles = [
    "src/app/page.tsx",
    "src/app/dashboard/page.tsx",
    "src/app/chat/page.tsx",
    "src/app/agents/page.tsx",
    "src/app/settings/page.tsx",
    "src/app/billing/page.tsx",
    "src/app/profile/page.tsx",
    "src/app/admin/page.tsx",
    "src/app/auth/login/page.tsx",
    "src/app/auth/signup/page.tsx",
  ];

  pageFiles.forEach((pagePath) => {
    it(`Page file exists: ${pagePath}`, () => {
      const fullPath = path.resolve(pagePath);
      expect(fs.existsSync(fullPath)).toBe(true);
    });
  });
});
