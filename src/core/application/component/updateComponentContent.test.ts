import { beforeEach, describe, expect, it } from "vitest";
import {
  createComponent,
  type JsonValue,
} from "@/core/domain/component/entity";
import type {
  ComponentCategory,
  ComponentDescription,
  ComponentId,
  ComponentName,
  ComponentTag,
} from "@/core/domain/component/valueObject";
import { createUser } from "@/core/domain/user/entity";
import type {
  Email,
  PasswordHash,
  UserId,
  UserName,
} from "@/core/domain/user/valueObject";
import { ApplicationErrorCode } from "@/core/error/application";
import { createTestContext } from "../__test__/helpers";
import type { Context } from "../context";
import { updateComponentContent } from "./updateComponentContent";

describe("updateComponentContent", () => {
  let context: Context;
  let testUser1Id: UserId;
  let testUser2Id: UserId;

  beforeEach(async () => {
    context = await createTestContext();

    // Create test users
    const user1Result = createUser({
      email: "user1@example.com" as Email,
      passwordHash: "hashedPassword123" as PasswordHash,
      name: "Test User 1" as UserName,
    });
    if (user1Result.isOk()) {
      const saveResult = await context.userRepository.save(
        user1Result.value.data,
      );
      if (saveResult.isOk()) {
        testUser1Id = saveResult.value.id;
      }
    }

    const user2Result = createUser({
      email: "user2@example.com" as Email,
      passwordHash: "hashedPassword123" as PasswordHash,
      name: "Test User 2" as UserName,
    });
    if (user2Result.isOk()) {
      const saveResult = await context.userRepository.save(
        user2Result.value.data,
      );
      if (saveResult.isOk()) {
        testUser2Id = saveResult.value.id;
      }
    }
  });

  describe("正常系", () => {
    it("所有者がコンポーネントのコンテンツ構造を更新できる", async () => {
      const componentResult = createComponent({
        ownerId: testUser1Id,
        name: "Test Component" as ComponentName,
        description: "Test description" as ComponentDescription,
        category: "layout" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      expect(componentResult.isOk()).toBe(true);
      if (componentResult.isOk()) {
        await context.componentRepository.save(componentResult.value.data);
        const componentId = componentResult.value.data.id;

        const newContent: JsonValue = {
          type: "container",
          children: [{ type: "text", value: "Hello" }],
        };

        const result = await updateComponentContent(context, {
          componentId,
          userId: testUser1Id,
          content: newContent,
        });

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.content).toEqual(newContent);
        }
      }
    });

    it("更新成功時に更新日時が更新される", async () => {
      const componentResult = createComponent({
        ownerId: testUser1Id,
        name: "Test Component" as ComponentName,
        description: "Test description" as ComponentDescription,
        category: "content" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      expect(componentResult.isOk()).toBe(true);
      if (componentResult.isOk()) {
        await context.componentRepository.save(componentResult.value.data);
        const componentId = componentResult.value.data.id;
        const originalUpdatedAt = componentResult.value.data.updatedAt;

        // Wait a bit to ensure timestamp difference
        await new Promise((resolve) => setTimeout(resolve, 10));

        const newContent: JsonValue = { data: "updated" };

        const result = await updateComponentContent(context, {
          componentId,
          userId: testUser1Id,
          content: newContent,
        });

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.updatedAt.getTime()).toBeGreaterThan(
            originalUpdatedAt.getTime(),
          );
        }
      }
    });

    it("更新成功時に自動保存バージョンが作成される", async () => {
      const componentResult = createComponent({
        ownerId: testUser1Id,
        name: "Test Component" as ComponentName,
        description: "Test description" as ComponentDescription,
        category: "form" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      expect(componentResult.isOk()).toBe(true);
      if (componentResult.isOk()) {
        await context.componentRepository.save(componentResult.value.data);
        const componentId = componentResult.value.data.id;

        const newContent: JsonValue = { version: 2 };

        const result = await updateComponentContent(context, {
          componentId,
          userId: testUser1Id,
          content: newContent,
        });

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          // Check that auto-save version was created
          const versionsResult =
            await context.componentVersionRepository.findByComponentId(
              componentId,
              { page: 1, limit: 10 },
            );
          expect(versionsResult.isOk()).toBe(true);
          if (versionsResult.isOk()) {
            // Should have at least 1 version (auto-save)
            expect(versionsResult.value.items.length).toBeGreaterThanOrEqual(1);
            // Check for auto-save version
            const autoSaveVersion = versionsResult.value.items.find(
              (v) => v.metadata.saveType === "auto",
            );
            expect(autoSaveVersion).toBeDefined();
          }
        }
      }
    });

    it("自動保存バージョンが60件を超えると古いバージョンが削除され最新50件が保持される", async () => {
      const componentResult = createComponent({
        ownerId: testUser1Id,
        name: "Test Component" as ComponentName,
        description: "Test description" as ComponentDescription,
        category: "media" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      expect(componentResult.isOk()).toBe(true);
      if (componentResult.isOk()) {
        await context.componentRepository.save(componentResult.value.data);
        const componentId = componentResult.value.data.id;

        // Create 61 auto-save versions
        for (let i = 0; i < 61; i++) {
          const newContent: JsonValue = { version: i };
          await updateComponentContent(context, {
            componentId,
            userId: testUser1Id,
            content: newContent,
          });
        }

        // Check that only 50 auto-save versions remain
        const countResult =
          await context.componentVersionRepository.countAutoSaveVersions(
            componentId,
          );
        expect(countResult.isOk()).toBe(true);
        if (countResult.isOk()) {
          expect(countResult.value).toBeLessThanOrEqual(50);
        }
      }
    });
  });

  describe("異常系", () => {
    it("所有者以外が更新するとAccessDeniedErrorが返る", async () => {
      const componentResult = createComponent({
        ownerId: testUser1Id,
        name: "Test Component" as ComponentName,
        description: "Test description" as ComponentDescription,
        category: "navigation" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      expect(componentResult.isOk()).toBe(true);
      if (componentResult.isOk()) {
        await context.componentRepository.save(componentResult.value.data);
        const componentId = componentResult.value.data.id;

        const newContent: JsonValue = { data: "unauthorized" };

        const result = await updateComponentContent(context, {
          componentId,
          userId: testUser2Id,
          content: newContent,
        });

        expect(result.isErr()).toBe(true);
        if (result.isErr()) {
          expect("code" in result.error && result.error.code).toBe(
            ApplicationErrorCode.PERMISSION_DENIED,
          );
        }
      }
    });

    it("存在しないComponentIdで更新するとComponentNotFoundErrorが返る", async () => {
      const fakeComponentId =
        "00000000-0000-0000-0000-000000000000" as ComponentId;

      const newContent: JsonValue = { data: "test" };

      const result = await updateComponentContent(context, {
        componentId: fakeComponentId,
        userId: testUser1Id,
        content: newContent,
      });

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.NOT_FOUND,
        );
      }
    });

    it("archivedステータスのコンポーネントを更新するとComponentArchivedErrorが返る", async () => {
      const componentResult = createComponent({
        ownerId: testUser1Id,
        name: "Archived Component" as ComponentName,
        description: "Archived description" as ComponentDescription,
        category: "other" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      expect(componentResult.isOk()).toBe(true);
      if (componentResult.isOk()) {
        let component = componentResult.value.data;
        component = { ...component, status: "archived" };
        await context.componentRepository.save(component);
        const componentId = component.id;

        const newContent: JsonValue = { data: "archived" };

        const result = await updateComponentContent(context, {
          componentId,
          userId: testUser1Id,
          content: newContent,
        });

        expect(result.isErr()).toBe(true);
        if (result.isErr()) {
          expect("code" in result.error && result.error.code).toBe(
            ApplicationErrorCode.INVALID_STATE,
          );
        }
      }
    });

    it("無効なJSON構造で更新するとInvalidContentErrorが返る", async () => {
      const componentResult = createComponent({
        ownerId: testUser1Id,
        name: "Test Component" as ComponentName,
        description: "Test description" as ComponentDescription,
        category: "layout" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      expect(componentResult.isOk()).toBe(true);
      if (componentResult.isOk()) {
        await context.componentRepository.save(componentResult.value.data);
        const componentId = componentResult.value.data.id;

        // JsonValue type enforces valid JSON, but we can test with circular reference
        // For this test, we'll use undefined which is not a valid JsonValue
        const invalidContent = undefined as unknown as JsonValue;

        const result = await updateComponentContent(context, {
          componentId,
          userId: testUser1Id,
          content: invalidContent,
        });

        expect(result.isErr()).toBe(true);
      }
    });
  });
});
