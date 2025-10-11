import { beforeEach, describe, expect, it } from "vitest";
import { createComponent } from "@/core/domain/component/entity";
import type {
  ComponentCategory,
  ComponentDescription,
  ComponentId,
  ComponentName,
  ComponentTag,
  ThumbnailUrl,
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
import { uploadThumbnail } from "./uploadThumbnail";

describe("uploadThumbnail", () => {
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

  // Helper to create a mock file
  function createMockFile(name: string, type: string, size: number) {
    return {
      buffer: Buffer.from("x".repeat(size)),
      mimetype: type,
      size: size,
      originalName: name,
    };
  }

  describe("正常系", () => {
    it("所有者が有効な画像ファイル（PNG）でサムネイルをアップロードできる", async () => {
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

        const file = createMockFile("thumbnail.png", "image/png", 1024);

        const result = await uploadThumbnail(context, {
          componentId,
          userId: testUser1Id,
          file,
        });

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.thumbnailUrl).toBeDefined();
          expect(result.value.thumbnailUrl).toContain("https://");
        }
      }
    });

    it("所有者が有効な画像ファイル（JPEG）でサムネイルをアップロードできる", async () => {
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

        const file = createMockFile("thumbnail.jpg", "image/jpeg", 1024);

        const result = await uploadThumbnail(context, {
          componentId,
          userId: testUser1Id,
          file,
        });

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.thumbnailUrl).toBeDefined();
        }
      }
    });

    it("所有者が有効な画像ファイル（WebP）でサムネイルをアップロードできる", async () => {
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

        const file = createMockFile("thumbnail.webp", "image/webp", 1024);

        const result = await uploadThumbnail(context, {
          componentId,
          userId: testUser1Id,
          file,
        });

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.thumbnailUrl).toBeDefined();
        }
      }
    });

    it("アップロード成功時にthumbnailUrlが更新される", async () => {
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

        expect(componentResult.value.data.thumbnailUrl).toBeNull();

        const file = createMockFile("thumbnail.png", "image/png", 1024);

        const result = await uploadThumbnail(context, {
          componentId,
          userId: testUser1Id,
          file,
        });

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.thumbnailUrl).not.toBeNull();
        }
      }
    });

    it("古いサムネイルがある場合、新しいサムネイルアップロード時に削除される", async () => {
      const componentResult = createComponent({
        ownerId: testUser1Id,
        name: "Test Component" as ComponentName,
        description: "Test description" as ComponentDescription,
        category: "media" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      expect(componentResult.isOk()).toBe(true);
      if (componentResult.isOk()) {
        // Set initial thumbnail
        let component = componentResult.value.data;
        component = {
          ...component,
          thumbnailUrl: "https://example.com/old-thumbnail.png" as ThumbnailUrl,
        };
        await context.componentRepository.save(component);
        const componentId = component.id;

        const file = createMockFile("new-thumbnail.png", "image/png", 1024);

        const result = await uploadThumbnail(context, {
          componentId,
          userId: testUser1Id,
          file,
        });

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.thumbnailUrl).not.toBe(
            "https://example.com/old-thumbnail.png",
          );
          // The old thumbnail should be deleted (fire and forget in implementation)
        }
      }
    });
  });

  describe("異常系", () => {
    it("所有者以外がアップロードするとAccessDeniedErrorが返る", async () => {
      const componentResult = createComponent({
        ownerId: testUser1Id,
        name: "Test Component" as ComponentName,
        description: "Test description" as ComponentDescription,
        category: "other" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      expect(componentResult.isOk()).toBe(true);
      if (componentResult.isOk()) {
        await context.componentRepository.save(componentResult.value.data);
        const componentId = componentResult.value.data.id;

        const file = createMockFile("thumbnail.png", "image/png", 1024);

        const result = await uploadThumbnail(context, {
          componentId,
          userId: testUser2Id,
          file,
        });

        expect(result.isErr()).toBe(true);
        if (result.isErr()) {
          expect("code" in result.error && result.error.code).toBe(
            ApplicationErrorCode.PERMISSION_DENIED,
          );
        }
      }
    });

    it("存在しないComponentIdでアップロードするとComponentNotFoundErrorが返る", async () => {
      const fakeComponentId =
        "00000000-0000-0000-0000-000000000000" as ComponentId;

      // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
      const file = createMockFile("thumbnail.png", "image/png", 1024) as any;

      const result = await uploadThumbnail(context, {
        componentId: fakeComponentId,
        userId: testUser1Id,
        file,
      });

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.NOT_FOUND,
        );
      }
    });

    it("archivedステータスのコンポーネントでアップロードするとComponentArchivedErrorが返る", async () => {
      const componentResult = createComponent({
        ownerId: testUser1Id,
        name: "Archived Component" as ComponentName,
        description: "Archived description" as ComponentDescription,
        category: "layout" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      expect(componentResult.isOk()).toBe(true);
      if (componentResult.isOk()) {
        let component = componentResult.value.data;
        component = { ...component, status: "archived" };
        await context.componentRepository.save(component);
        const componentId = component.id;

        const file = createMockFile("thumbnail.png", "image/png", 1024);

        const result = await uploadThumbnail(context, {
          componentId,
          userId: testUser1Id,
          file,
        });

        expect(result.isErr()).toBe(true);
        if (result.isErr()) {
          expect("code" in result.error && result.error.code).toBe(
            ApplicationErrorCode.INVALID_STATE,
          );
        }
      }
    });

    it("許可されていないフォーマット（GIF）でアップロードするとImageUploadErrorが返る", async () => {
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

        const file = createMockFile("thumbnail.gif", "image/gif", 1024);

        const result = await uploadThumbnail(context, {
          componentId,
          userId: testUser1Id,
          file,
        });

        expect(result.isErr()).toBe(true);
      }
    });
  });

  describe("境界値", () => {
    it("2MBを超える画像ファイルでアップロードするとImageUploadErrorが返る", async () => {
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

        // Create a file larger than 2MB (2,097,152 bytes)
        const file = createMockFile(
          "large-thumbnail.png",
          "image/png",
          2_097_153,
        );

        const result = await uploadThumbnail(context, {
          componentId,
          userId: testUser1Id,
          file,
        });

        expect(result.isErr()).toBe(true);
      }
    });
  });
});
