import { beforeEach, describe, expect, it } from "vitest";
import { createComponent } from "@/core/domain/component/entity";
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
import { archiveComponent } from "./archiveComponent";

describe("archiveComponent", () => {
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
    it("所有者がコンポーネントをアーカイブできる", async () => {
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

        const result = await archiveComponent(context, {
          componentId,
          userId: testUser1Id,
        });

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.status).toBe("archived");
        }
      }
    });

    it("アーカイブ成功時にstatusがarchivedに変更される", async () => {
      const componentResult = createComponent({
        ownerId: testUser1Id,
        name: "Draft Component" as ComponentName,
        description: "Draft description" as ComponentDescription,
        category: "content" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      expect(componentResult.isOk()).toBe(true);
      if (componentResult.isOk()) {
        await context.componentRepository.save(componentResult.value.data);
        const componentId = componentResult.value.data.id;

        expect(componentResult.value.data.status).toBe("draft");

        const result = await archiveComponent(context, {
          componentId,
          userId: testUser1Id,
        });

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.status).toBe("archived");
        }
      }
    });

    it("アーカイブ成功時に更新日時が更新される", async () => {
      const componentResult = createComponent({
        ownerId: testUser1Id,
        name: "Component" as ComponentName,
        description: "Description" as ComponentDescription,
        category: "navigation" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      expect(componentResult.isOk()).toBe(true);
      if (componentResult.isOk()) {
        await context.componentRepository.save(componentResult.value.data);
        const componentId = componentResult.value.data.id;
        const originalUpdatedAt = componentResult.value.data.updatedAt;

        await new Promise((resolve) => setTimeout(resolve, 10));

        const result = await archiveComponent(context, {
          componentId,
          userId: testUser1Id,
        });

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.updatedAt.getTime()).toBeGreaterThan(
            originalUpdatedAt.getTime(),
          );
        }
      }
    });
  });

  describe("異常系", () => {
    it("所有者以外がアーカイブするとAccessDeniedErrorが返る", async () => {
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

        const result = await archiveComponent(context, {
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

    it("存在しないComponentIdでアーカイブするとComponentNotFoundErrorが返る", async () => {
      const fakeComponentId =
        "00000000-0000-0000-0000-000000000000" as ComponentId;

      const result = await archiveComponent(context, {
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
