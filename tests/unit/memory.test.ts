import { describe, it, expect } from "vitest";
import { extractMemoryFromMessage } from "../../src/lib/memory";

describe("Memory Service", () => {
  describe("extractMemoryFromMessage", () => {
    it("extracts user name from 'my name is' pattern", () => {
      const result = extractMemoryFromMessage("Hi, my name is John Doe.", "user-1");
      expect(result).not.toBeNull();
      expect(result?.key).toBe("user_name");
      expect(result?.value).toBe("John Doe");
      expect(result?.type).toBe("preference");
    });

    it("extracts user name from 'I am' pattern", () => {
      const result = extractMemoryFromMessage("I am Alice Johnson.", "user-1");
      expect(result).not.toBeNull();
      expect(result?.key).toBe("user_name");
      expect(result?.value).toBe("Alice Johnson");
    });

    it("extracts profession with multi-word values", () => {
      const result = extractMemoryFromMessage("I work as a software engineer.", "user-1");
      expect(result).not.toBeNull();
      expect(result?.key).toBe("profession");
      expect(result?.value).toBe("software engineer");
      expect(result?.type).toBe("fact");
    });

    it("extracts location with multi-word values", () => {
      const result = extractMemoryFromMessage("I'm from San Francisco.", "user-1");
      expect(result).not.toBeNull();
      expect(result?.key).toBe("location");
      expect(result?.value).toBe("San Francisco");
    });

    it("extracts interests with multi-word values", () => {
      const result = extractMemoryFromMessage("I like playing guitar.", "user-1");
      expect(result).not.toBeNull();
      expect(result?.key).toBe("interest");
      expect(result?.value).toBe("playing guitar");
    });

    it("extracts learning topics", () => {
      const result = extractMemoryFromMessage("I've been learning TypeScript programming.", "user-1");
      expect(result).not.toBeNull();
      expect(result?.key).toBe("learning_topic");
      expect(result?.value).toBe("TypeScript programming");
    });

    it("returns null for non-matching messages", () => {
      const result = extractMemoryFromMessage("What is the weather today?", "user-1");
      expect(result).toBeNull();
    });
  });
});
