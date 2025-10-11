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
import { getComponent } from "./getComponent";

describe("getComponent", () => {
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
    it("所有者が自身のコンポーネントを取得できる", async () => {
      const componentResult = createComponent({
        ownerId: testUser1Id,
        name: "Test Component" as ComponentName,
        description: "Test description" as ComponentDescription,
        category: "layout" as ComponentCategory,
        tags: ["test" as ComponentTag],
      });

      expect(componentResult.isOk()).toBe(true);
      if (componentResult.isOk()) {
        await context.componentRepository.save(componentResult.value.data);
        const componentId = componentResult.value.data.id;

        const result = await getComponent(context, {
          componentId,
          userId: testUser1Id,
        });

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.id).toBe(componentId);
          expect(result.value.ownerId).toBe(testUser1Id);
        }
      }
    });

    it("所有者がdraftステータスのコンポーネントを取得できる", async () => {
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

        const result = await getComponent(context, {
          componentId,
          userId: testUser1Id,
        });

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.status).toBe("draft");
        }
      }
    });

    it("所有者がpublicステータスのコンポーネントを取得できる", async () => {
      const componentResult = createComponent({
        ownerId: testUser1Id,
        name: "Public Component" as ComponentName,
        description: "Public description" as ComponentDescription,
        category: "navigation" as ComponentCategory,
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

        const result = await getComponent(context, {
          componentId,
          userId: testUser1Id,
        });

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.status).toBe("public");
        }
      }
    });

    it("所有者がarchivedステータスのコンポーネントを取得できる", async () => {
      const componentResult = createComponent({
        ownerId: testUser1Id,
        name: "Archived Component" as ComponentName,
        description: "Archived description" as ComponentDescription,
        category: "form" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      expect(componentResult.isOk()).toBe(true);
      if (componentResult.isOk()) {
        let component = componentResult.value.data;
        component = { ...component, status: "archived" };
        await context.componentRepository.save(component);
        const componentId = component.id;

        const result = await getComponent(context, {
          componentId,
          userId: testUser1Id,
        });

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.status).toBe("archived");
        }
      }
    });

    it("所有者以外がpublicステータスのコンポーネントを取得できる", async () => {
      const componentResult = createComponent({
        ownerId: testUser1Id,
        name: "Public Component" as ComponentName,
        description: "Public description" as ComponentDescription,
        category: "media" as ComponentCategory,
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

        const result = await getComponent(context, {
          componentId,
          userId: testUser2Id,
        });

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.id).toBe(componentId);
          expect(result.value.status).toBe("public");
        }
      }
    });
  });

  describe("異常系", () => {
    it("所有者以外がdraftステータスのコンポーネントを取得するとAccessDeniedErrorが返る", async () => {
      const componentResult = createComponent({
        ownerId: testUser1Id,
        name: "Draft Component" as ComponentName,
        description: "Draft description" as ComponentDescription,
        category: "layout" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      expect(componentResult.isOk()).toBe(true);
      if (componentResult.isOk()) {
        await context.componentRepository.save(componentResult.value.data);
        const componentId = componentResult.value.data.id;

        const result = await getComponent(context, {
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

    it("所有者以外がarchivedステータスのコンポーネントを取得するとAccessDeniedErrorが返る", async () => {
      const componentResult = createComponent({
        ownerId: testUser1Id,
        name: "Archived Component" as ComponentName,
        description: "Archived description" as ComponentDescription,
        category: "content" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      expect(componentResult.isOk()).toBe(true);
      if (componentResult.isOk()) {
        let component = componentResult.value.data;
        component = { ...component, status: "archived" };
        await context.componentRepository.save(component);
        const componentId = component.id;

        const result = await getComponent(context, {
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

    it("存在しないComponentIdで取得するとComponentNotFoundErrorが返る", async () => {
      const fakeComponentId =
        "00000000-0000-0000-0000-000000000000" as ComponentId;

      const result = await getComponent(context, {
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
