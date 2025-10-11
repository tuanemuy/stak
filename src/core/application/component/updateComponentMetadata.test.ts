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
import { updateComponentMetadata } from "./updateComponentMetadata";

describe("updateComponentMetadata", () => {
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
    it("所有者がコンポーネントのメタデータを更新できる", async () => {
      const componentResult = createComponent({
        ownerId: testUser1Id,
        name: "Original Name" as ComponentName,
        description: "Original description" as ComponentDescription,
        category: "layout" as ComponentCategory,
        tags: ["tag1" as ComponentTag],
      });

      expect(componentResult.isOk()).toBe(true);
      if (componentResult.isOk()) {
        await context.componentRepository.save(componentResult.value.data);
        const componentId = componentResult.value.data.id;

        const result = await updateComponentMetadata(context, {
          componentId,
          userId: testUser1Id,
          name: "Updated Name" as ComponentName,
          description: "Updated description" as ComponentDescription,
          category: "content" as ComponentCategory,
          tags: ["tag2" as ComponentTag],
        });

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.name).toBe("Updated Name");
          expect(result.value.description).toBe("Updated description");
          expect(result.value.category).toBe("content");
          expect(result.value.tags).toEqual(["tag2" as ComponentTag]);
        }
      }
    });

    it("名前を更新できる", async () => {
      const componentResult = createComponent({
        ownerId: testUser1Id,
        name: "Old Name" as ComponentName,
        description: "Description" as ComponentDescription,
        category: "navigation" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      expect(componentResult.isOk()).toBe(true);
      if (componentResult.isOk()) {
        await context.componentRepository.save(componentResult.value.data);
        const componentId = componentResult.value.data.id;

        const result = await updateComponentMetadata(context, {
          componentId,
          userId: testUser1Id,
          name: "New Name" as ComponentName,
        });

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.name).toBe("New Name");
        }
      }
    });

    it("説明を更新できる", async () => {
      const componentResult = createComponent({
        ownerId: testUser1Id,
        name: "Component Name" as ComponentName,
        description: "Old description" as ComponentDescription,
        category: "form" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      expect(componentResult.isOk()).toBe(true);
      if (componentResult.isOk()) {
        await context.componentRepository.save(componentResult.value.data);
        const componentId = componentResult.value.data.id;

        const result = await updateComponentMetadata(context, {
          componentId,
          userId: testUser1Id,
          description: "New description" as ComponentDescription,
        });

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.description).toBe("New description");
        }
      }
    });

    it("カテゴリを更新できる", async () => {
      const componentResult = createComponent({
        ownerId: testUser1Id,
        name: "Component" as ComponentName,
        description: "Description" as ComponentDescription,
        category: "media" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      expect(componentResult.isOk()).toBe(true);
      if (componentResult.isOk()) {
        await context.componentRepository.save(componentResult.value.data);
        const componentId = componentResult.value.data.id;

        const result = await updateComponentMetadata(context, {
          componentId,
          userId: testUser1Id,
          category: "other" as ComponentCategory,
        });

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.category).toBe("other");
        }
      }
    });

    it("タグを更新できる", async () => {
      const componentResult = createComponent({
        ownerId: testUser1Id,
        name: "Component" as ComponentName,
        description: "Description" as ComponentDescription,
        category: "layout" as ComponentCategory,
        tags: ["old-tag" as ComponentTag],
      });

      expect(componentResult.isOk()).toBe(true);
      if (componentResult.isOk()) {
        await context.componentRepository.save(componentResult.value.data);
        const componentId = componentResult.value.data.id;

        const result = await updateComponentMetadata(context, {
          componentId,
          userId: testUser1Id,
          tags: ["new-tag" as ComponentTag, "another-tag" as ComponentTag],
        });

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.tags).toEqual([
            "new-tag" as ComponentTag,
            "another-tag" as ComponentTag,
          ]);
        }
      }
    });

    it("更新成功時に更新日時が更新される", async () => {
      const componentResult = createComponent({
        ownerId: testUser1Id,
        name: "Component" as ComponentName,
        description: "Description" as ComponentDescription,
        category: "content" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      expect(componentResult.isOk()).toBe(true);
      if (componentResult.isOk()) {
        await context.componentRepository.save(componentResult.value.data);
        const componentId = componentResult.value.data.id;
        const originalUpdatedAt = componentResult.value.data.updatedAt;

        await new Promise((resolve) => setTimeout(resolve, 10));

        const result = await updateComponentMetadata(context, {
          componentId,
          userId: testUser1Id,
          name: "New Name" as ComponentName,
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
    it("所有者以外が更新するとAccessDeniedErrorが返る", async () => {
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

        const result = await updateComponentMetadata(context, {
          componentId,
          userId: testUser2Id,
          name: "Hacked Name" as ComponentName,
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

      const result = await updateComponentMetadata(context, {
        componentId: fakeComponentId,
        userId: testUser1Id,
        name: "New Name" as ComponentName,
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
        description: "Description" as ComponentDescription,
        category: "form" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      expect(componentResult.isOk()).toBe(true);
      if (componentResult.isOk()) {
        let component = componentResult.value.data;
        component = { ...component, status: "archived" };
        await context.componentRepository.save(component);
        const componentId = component.id;

        const result = await updateComponentMetadata(context, {
          componentId,
          userId: testUser1Id,
          name: "New Name" as ComponentName,
        });

        expect(result.isErr()).toBe(true);
        if (result.isErr()) {
          expect("code" in result.error && result.error.code).toBe(
            ApplicationErrorCode.INVALID_STATE,
          );
        }
      }
    });

    it("空の名前で更新するとInvalidNameErrorが返る", async () => {
      const componentResult = createComponent({
        ownerId: testUser1Id,
        name: "Component" as ComponentName,
        description: "Description" as ComponentDescription,
        category: "media" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      expect(componentResult.isOk()).toBe(true);
      if (componentResult.isOk()) {
        await context.componentRepository.save(componentResult.value.data);
        const componentId = componentResult.value.data.id;

        const result = await updateComponentMetadata(context, {
          componentId,
          userId: testUser1Id,
          name: "" as ComponentName,
        });

        expect(result.isErr()).toBe(true);
      }
    });
  });

  describe("境界値", () => {
    it("100文字を超える名前で更新するとInvalidNameErrorが返る", async () => {
      const componentResult = createComponent({
        ownerId: testUser1Id,
        name: "Component" as ComponentName,
        description: "Description" as ComponentDescription,
        category: "other" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      expect(componentResult.isOk()).toBe(true);
      if (componentResult.isOk()) {
        await context.componentRepository.save(componentResult.value.data);
        const componentId = componentResult.value.data.id;

        const result = await updateComponentMetadata(context, {
          componentId,
          userId: testUser1Id,
          name: "a".repeat(101) as ComponentName,
        });

        expect(result.isErr()).toBe(true);
      }
    });

    it("500文字を超える説明で更新するとバリデーションエラーが返る", async () => {
      const componentResult = createComponent({
        ownerId: testUser1Id,
        name: "Component" as ComponentName,
        description: "Description" as ComponentDescription,
        category: "layout" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      expect(componentResult.isOk()).toBe(true);
      if (componentResult.isOk()) {
        await context.componentRepository.save(componentResult.value.data);
        const componentId = componentResult.value.data.id;

        const result = await updateComponentMetadata(context, {
          componentId,
          userId: testUser1Id,
          description: "a".repeat(501) as ComponentDescription,
        });

        expect(result.isErr()).toBe(true);
      }
    });

    it("10個を超えるタグで更新するとInvalidTagsErrorが返る", async () => {
      const componentResult = createComponent({
        ownerId: testUser1Id,
        name: "Component" as ComponentName,
        description: "Description" as ComponentDescription,
        category: "content" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      expect(componentResult.isOk()).toBe(true);
      if (componentResult.isOk()) {
        await context.componentRepository.save(componentResult.value.data);
        const componentId = componentResult.value.data.id;

        const tags: ComponentTag[] = [];
        for (let i = 0; i < 11; i++) {
          tags.push(`tag${i}` as ComponentTag);
        }

        const result = await updateComponentMetadata(context, {
          componentId,
          userId: testUser1Id,
          tags,
        });

        expect(result.isErr()).toBe(true);
      }
    });
  });
});
