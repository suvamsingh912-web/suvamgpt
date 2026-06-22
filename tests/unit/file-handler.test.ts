import { describe, it, expect } from "vitest";
import { SUPPORTED_FILE_TYPES, MAX_FILE_SIZE } from "../../src/lib/file-handler";

describe("File Handler", () => {
  describe("SUPPORTED_FILE_TYPES", () => {
    it("includes text files", () => {
      expect(SUPPORTED_FILE_TYPES).toContain("text/plain");
    });

    it("includes PDF", () => {
      expect(SUPPORTED_FILE_TYPES).toContain("application/pdf");
    });

    it("includes images", () => {
      expect(SUPPORTED_FILE_TYPES).toContain("image/png");
      expect(SUPPORTED_FILE_TYPES).toContain("image/jpeg");
      expect(SUPPORTED_FILE_TYPES).toContain("image/webp");
    });

    it("includes documents", () => {
      expect(SUPPORTED_FILE_TYPES).toContain(
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      );
    });
  });

  describe("MAX_FILE_SIZE", () => {
    it("is 50MB", () => {
      expect(MAX_FILE_SIZE).toBe(50 * 1024 * 1024);
    });
  });
});
