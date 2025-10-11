import { beforeEach, describe, expect, it } from "vitest";
import {
  createComponent,
  createComponentVersion,
} from "@/core/domain/component/entity";
import type {
  ComponentCategory,
  ComponentDescription,
  ComponentId,
  ComponentName,
  ComponentTag,
} from "@/core/domain/component/valueObject";
import { createVersionNumber } from "@/core/domain/component/valueObject";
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
import { listComponentVersions } from "./listComponentVersions";

describe("listComponentVersions", () => {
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
    it("所有者がコンポーネントのバージョン履歴を取得できる", async () => {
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

        // Create some versions
        const version1Result = createComponentVersion({
          componentId,
          versionNumber: createVersionNumber(1),
          content: { version: 1 },
          metadata: { saveType: "manual", description: "Version 1" },
        });

        const version2Result = createComponentVersion({
          componentId,
          versionNumber: createVersionNumber(2),
          content: { version: 2 },
          metadata: { saveType: "manual", description: "Version 2" },
        });

        if (version1Result.isOk() && version2Result.isOk()) {
          await context.componentVersionRepository.save(version1Result.value);
          await context.componentVersionRepository.save(version2Result.value);

          const result = await listComponentVersions(context, {
            componentId,
            userId: testUser1Id,
          });

          expect(result.isOk()).toBe(true);
          if (result.isOk()) {
            expect(result.value.items.length).toBeGreaterThanOrEqual(2);
          }
        }
      }
    });

    it("所有者以外が公開コンポーネントのバージョン履歴を取得できる", async () => {
      const componentResult = createComponent({
        ownerId: testUser1Id,
        name: "Public Component" as ComponentName,
        description: "Public description" as ComponentDescription,
        category: "content" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      expect(componentResult.isOk()).toBe(true);
      if (componentResult.isOk()) {
        let component = componentResult.value.data;
        component = {
          ...component,
          status: "public",
          // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
          thumbnailUrl: "https://example.com/thumbnail.png" as any,
        };
        await context.componentRepository.save(component);
        const componentId = component.id;

        // Create a version
        const versionResult = createComponentVersion({
          componentId,
          versionNumber: createVersionNumber(1),
          content: { version: 1 },
          metadata: { saveType: "manual", description: "Version 1" },
        });

        if (versionResult.isOk()) {
          await context.componentVersionRepository.save(versionResult.value);

          const result = await listComponentVersions(context, {
            componentId,
            userId: testUser2Id,
          });

          expect(result.isOk()).toBe(true);
          if (result.isOk()) {
            expect(result.value.items.length).toBeGreaterThanOrEqual(1);
          }
        }
      }
    });

    it("ページネーションを適用してバージョン履歴を取得できる", async () => {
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

        // Create multiple versions
        for (let i = 1; i <= 5; i++) {
          const versionResult = createComponentVersion({
            componentId,
            versionNumber: createVersionNumber(i),
            content: { version: i },
            metadata: { saveType: "manual", description: `Version ${i}` },
          });
          if (versionResult.isOk()) {
            await context.componentVersionRepository.save(versionResult.value);
          }
        }

        const result = await listComponentVersions(context, {
          componentId,
          userId: testUser1Id,
          pagination: { page: 1, limit: 2 },
        });

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.items.length).toBeLessThanOrEqual(2);
          expect(result.value.page).toBe(1);
          expect(result.value.limit).toBe(2);
          expect(result.value.total).toBeGreaterThanOrEqual(5);
        }
      }
    });
  });

  describe("異常系", () => {
    it("所有者以外がdraftステータスのコンポーネントのバージョン履歴を取得するとAccessDeniedErrorが返る", async () => {
      const componentResult = createComponent({
        ownerId: testUser1Id,
        name: "Draft Component" as ComponentName,
        description: "Draft description" as ComponentDescription,
        category: "form" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      expect(componentResult.isOk()).toBe(true);
      if (componentResult.isOk()) {
        await context.componentRepository.save(componentResult.value.data);
        const componentId = componentResult.value.data.id;

        const result = await listComponentVersions(context, {
          componentId,
          userId: testUser2Id,
        });

        expect(result.isErr()).toBe(true);
        if (result.isErr()) {
          expect("code" in result.error && result.error.code).toBe(
            ApplicationErrorCode.PERMISSION_DENIED,
          );
        }
      }
    });

    it("存在しないComponentIdでバージョン履歴を取得するとComponentNotFoundErrorが返る", async () => {
      const fakeComponentId =
        "00000000-0000-0000-0000-000000000000" as ComponentId;

      const result = await listComponentVersions(context, {
        componentId: fakeComponentId,
        userId: testUser1Id,
      });

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.NOT_FOUND,
        );
      }
    });
  });
});
