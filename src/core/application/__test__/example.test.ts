import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Context } from "../context";
import { createTestContext } from "./helpers";

describe("Test Database Examples", () => {
  describe("Memory Database (recommended for speed)", () => {
    let context: Context & { cleanup: () => Promise<void> };

    beforeEach(async () => {
      // Create test context with in-memory database (default)
      // This is faster and recommended for most tests
      context = await createTestContext("memory");
    });

    afterEach(async () => {
      // Always cleanup to close database connections
      // This prevents memory leaks and connection timeouts
      await context.cleanup();
    });

    it("should work with in-memory database", async () => {
      // Test implementation
      expect(context.db).toBeDefined();
    });
  });

  describe("File-based Database (for testing persistence)", () => {
    let context: Context & { cleanup: () => Promise<void> };

    beforeEach(async () => {
      // Create test context with file-based database
      // Use this when you need to test database persistence
      context = await createTestContext("file");
    });

    afterEach(async () => {
      // IMPORTANT: Always cleanup file-based databases
      // This removes temporary files and closes connections
      await context.cleanup();
    });

    it("should work with file-based database", async () => {
      // Test implementation
      expect(context.db).toBeDefined();
    });
  });
});
