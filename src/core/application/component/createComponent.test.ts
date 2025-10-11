import { beforeEach, describe, expect, it } from "vitest";
import type {
  ComponentCategory,
  ComponentDescription,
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
import { createTestContext } from "../__test__/helpers";
import type { Context } from "../context";
import { createComponent } from "./createComponent";

describe("createComponent", () => {
  let context: Context;
  let testUserId: UserId;

  beforeEach(async () => {
    context = await createTestContext();

    // Create a test user
    const userResult = createUser({
      email: "test@example.com" as Email,
      passwordHash: "hashedPassword123" as PasswordHash,
      name: "Test User" as UserName,
    });
    if (userResult.isOk()) {
      const saveResult = await context.userRepository.save(
        userResult.value.data,
      );
      if (saveResult.isOk()) {
        testUserId = saveResult.value.id;
      }
    }
  });

  describe("正常系", () => {
    it("有効な名前・説明・カテゴリでコンポーネントを作成できる", async () => {
      const input = {
        ownerId: testUserId,
        name: "Test Component" as ComponentName,
        description: "Test description" as ComponentDescription,
        category: "layout" as ComponentCategory,
        tags: ["test" as ComponentTag],
      };

      const result = await createComponent(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.id).toBeDefined();
        expect(result.value.name).toBe(input.name);
        expect(result.value.description).toBe(input.description);
        expect(result.value.category).toBe(input.category);
        expect(result.value.tags).toEqual(input.tags);
      }
    });

    it("作成成功時にstatusがdraftに設定される", async () => {
      const input = {
        ownerId: testUserId,
        name: "Draft Component" as ComponentName,
        description: "Draft description" as ComponentDescription,
        category: "content" as ComponentCategory,
        tags: [] as ComponentTag[],
      };

      const result = await createComponent(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.status).toBe("draft");
      }
    });

    it("作成成功時に初期バージョンが保存される", async () => {
      const input = {
        ownerId: testUserId,
        name: "Versioned Component" as ComponentName,
        description: "Versioned description" as ComponentDescription,
        category: "form" as ComponentCategory,
        tags: ["form" as ComponentTag, "input" as ComponentTag],
      };

      const result = await createComponent(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        // Check that initial version was saved
        const versionsResult =
          await context.componentVersionRepository.findByComponentId(
            result.value.id,
            { page: 1, limit: 10 },
          );
        expect(versionsResult.isOk()).toBe(true);
        if (versionsResult.isOk()) {
          expect(versionsResult.value.items.length).toBe(1);
          expect(versionsResult.value.items[0].versionNumber).toBe(1);
          expect(versionsResult.value.items[0].metadata.saveType).toBe(
            "manual",
          );
          expect(versionsResult.value.items[0].metadata.description).toBe(
            "Initial version",
          );
        }
      }
    });

    it("初期コンテンツ構造が空のJSONとして生成される", async () => {
      const input = {
        ownerId: testUserId,
        name: "Empty Content Component" as ComponentName,
        description: "Empty content description" as ComponentDescription,
        category: "media" as ComponentCategory,
        tags: [] as ComponentTag[],
      };

      const result = await createComponent(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.content).toEqual({});
      }
    });
  });

  describe("異常系", () => {
    it("空の名前で作成するとInvalidNameErrorが返る", async () => {
      const input = {
        ownerId: testUserId,
        name: "" as ComponentName,
        description: "Test description" as ComponentDescription,
        category: "layout" as ComponentCategory,
        tags: [] as ComponentTag[],
      };

      const result = await createComponent(context, input);

      expect(result.isErr()).toBe(true);
    });

    it("小文字英数字とハイフン以外を含むタグで作成するとInvalidTagsErrorが返る", async () => {
      const input = {
        ownerId: testUserId,
        name: "Test Component" as ComponentName,
        description: "Test description" as ComponentDescription,
        category: "layout" as ComponentCategory,
        tags: ["Invalid_Tag" as ComponentTag],
      };

      const result = await createComponent(context, input);

      expect(result.isErr()).toBe(true);
    });
  });

  describe("境界値", () => {
    it("100文字を超える名前で作成するとInvalidNameErrorが返る", async () => {
      const input = {
        ownerId: testUserId,
        name: "a".repeat(101) as ComponentName,
        description: "Test description" as ComponentDescription,
        category: "layout" as ComponentCategory,
        tags: [] as ComponentTag[],
      };

      const result = await createComponent(context, input);

      expect(result.isErr()).toBe(true);
    });

    it("500文字を超える説明で作成するとバリデーションエラーが返る", async () => {
      const input = {
        ownerId: testUserId,
        name: "Test Component" as ComponentName,
        description: "a".repeat(501) as ComponentDescription,
        category: "layout" as ComponentCategory,
        tags: [] as ComponentTag[],
      };

      const result = await createComponent(context, input);

      expect(result.isErr()).toBe(true);
    });

    it("10個を超えるタグで作成するとInvalidTagsErrorが返る", async () => {
      const tags: ComponentTag[] = [];
      for (let i = 0; i < 11; i++) {
        tags.push(`tag${i}` as ComponentTag);
      }

      const input = {
        ownerId: testUserId,
        name: "Test Component" as ComponentName,
        description: "Test description" as ComponentDescription,
        category: "layout" as ComponentCategory,
        tags,
      };

      const result = await createComponent(context, input);

      expect(result.isErr()).toBe(true);
    });

    it("50文字を超えるタグで作成するとInvalidTagsErrorが返る", async () => {
      const input = {
        ownerId: testUserId,
        name: "Test Component" as ComponentName,
        description: "Test description" as ComponentDescription,
        category: "layout" as ComponentCategory,
        tags: ["a".repeat(51) as ComponentTag],
      };

      const result = await createComponent(context, input);

      expect(result.isErr()).toBe(true);
    });
  });
});
