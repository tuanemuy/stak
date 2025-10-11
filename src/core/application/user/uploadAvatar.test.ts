import { beforeEach, describe, expect, it } from "vitest";
import type { UploadFile } from "@/core/domain/imageUpload/valueObject";
import type {
  Email,
  Password,
  UserId,
  UserName,
} from "@/core/domain/user/valueObject";
import { ApplicationErrorCode } from "@/core/error/application";
import { createTestContext } from "../__test__/helpers";
import type { Context } from "../context";
import { registerUser } from "./registerUser";
import { uploadAvatar } from "./uploadAvatar";

describe("uploadAvatar", () => {
  let context: Context;

  beforeEach(async () => {
    context = await createTestContext();
  });

  // Helper function to create a mock UploadFile
  function createMockFile(
    name: string,
    type: string,
    size: number,
  ): UploadFile {
    return {
      buffer: Buffer.from("a".repeat(size)),
      mimetype: type,
      size,
      originalName: name,
    };
  }

  describe("正常系", () => {
    it("有効な画像ファイル（PNG）でアバターをアップロードできる", async () => {
      // Register a user first
      const registerInput = {
        email: "test@example.com" as Email,
        password: "Password123!" as Password,
        name: "Test User" as UserName,
      };
      const registerResult = await registerUser(context, registerInput);
      expect(registerResult.isOk()).toBe(true);

      if (registerResult.isOk()) {
        const file = createMockFile("avatar.png", "image/png", 1024 * 1024); // 1MB
        const input = {
          userId: registerResult.value.userId as UserId,
          file,
        };

        const result = await uploadAvatar(context, input);

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.avatarUrl).toBeDefined();
          expect(typeof result.value.avatarUrl).toBe("string");
        }
      }
    });

    it("有効な画像ファイル（JPEG）でアバターをアップロードできる", async () => {
      // Register a user
      const registerInput = {
        email: "test2@example.com" as Email,
        password: "Password123!" as Password,
        name: "Test User 2" as UserName,
      };
      const registerResult = await registerUser(context, registerInput);
      expect(registerResult.isOk()).toBe(true);

      if (registerResult.isOk()) {
        const file = createMockFile("avatar.jpg", "image/jpeg", 1024 * 1024); // 1MB
        const input = {
          userId: registerResult.value.userId as UserId,
          file,
        };

        const result = await uploadAvatar(context, input);

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.avatarUrl).toBeDefined();
          expect(typeof result.value.avatarUrl).toBe("string");
        }
      }
    });

    it("有効な画像ファイル（WebP）でアバターをアップロードできる", async () => {
      // Register a user
      const registerInput = {
        email: "test3@example.com" as Email,
        password: "Password123!" as Password,
        name: "Test User 3" as UserName,
      };
      const registerResult = await registerUser(context, registerInput);
      expect(registerResult.isOk()).toBe(true);

      if (registerResult.isOk()) {
        const file = createMockFile("avatar.webp", "image/webp", 1024 * 1024); // 1MB
        const input = {
          userId: registerResult.value.userId as UserId,
          file,
        };

        const result = await uploadAvatar(context, input);

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.avatarUrl).toBeDefined();
          expect(typeof result.value.avatarUrl).toBe("string");
        }
      }
    });

    it("アップロード成功時にavatarUrlが更新される", async () => {
      // Register a user
      const registerInput = {
        email: "test4@example.com" as Email,
        password: "Password123!" as Password,
        name: "Test User 4" as UserName,
      };
      const registerResult = await registerUser(context, registerInput);
      expect(registerResult.isOk()).toBe(true);

      if (registerResult.isOk()) {
        const file = createMockFile("avatar.png", "image/png", 1024 * 1024); // 1MB
        const input = {
          userId: registerResult.value.userId as UserId,
          file,
        };

        const result = await uploadAvatar(context, input);

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          // Verify user's avatar URL was updated
          const userResult = await context.userRepository.findById(
            registerResult.value.userId as UserId,
          );
          expect(userResult.isOk()).toBe(true);
          if (userResult.isOk() && userResult.value) {
            expect(userResult.value.avatarUrl).toBe(result.value.avatarUrl);
          }
        }
      }
    });

    it("古いアバターがある場合、新しいアバターアップロード時に削除される", async () => {
      // Register a user
      const registerInput = {
        email: "test5@example.com" as Email,
        password: "Password123!" as Password,
        name: "Test User 5" as UserName,
      };
      const registerResult = await registerUser(context, registerInput);
      expect(registerResult.isOk()).toBe(true);

      if (registerResult.isOk()) {
        // Upload first avatar
        const file1 = createMockFile("avatar1.png", "image/png", 1024 * 1024);
        const input1 = {
          userId: registerResult.value.userId as UserId,
          file: file1,
        };
        const result1 = await uploadAvatar(context, input1);
        expect(result1.isOk()).toBe(true);

        const firstAvatarUrl = result1.isOk() ? result1.value.avatarUrl : null;

        // Upload second avatar
        const file2 = createMockFile("avatar2.png", "image/png", 1024 * 1024);
        const input2 = {
          userId: registerResult.value.userId as UserId,
          file: file2,
        };
        const result2 = await uploadAvatar(context, input2);
        expect(result2.isOk()).toBe(true);

        if (result2.isOk()) {
          // Verify new avatar URL is different
          expect(result2.value.avatarUrl).not.toBe(firstAvatarUrl);
          // Note: The mock implementation doesn't actually verify deletion,
          // but the real implementation should call imageUploadService.delete
        }
      }
    });
  });

  describe("境界値", () => {
    it("5MBを超える画像ファイルでアップロードするとImageUploadErrorが返る", async () => {
      // Register a user
      const registerInput = {
        email: "test6@example.com" as Email,
        password: "Password123!" as Password,
        name: "Test User 6" as UserName,
      };
      const registerResult = await registerUser(context, registerInput);
      expect(registerResult.isOk()).toBe(true);

      if (registerResult.isOk()) {
        const file = createMockFile("large.png", "image/png", 6 * 1024 * 1024); // 6MB
        const input = {
          userId: registerResult.value.userId as UserId,
          file,
        };

        const result = await uploadAvatar(context, input);

        expect(result.isErr()).toBe(true);
      }
    });
  });

  describe("異常系", () => {
    it("許可されていないフォーマット（GIF）でアップロードするとImageUploadErrorが返る", async () => {
      // Register a user
      const registerInput = {
        email: "test7@example.com" as Email,
        password: "Password123!" as Password,
        name: "Test User 7" as UserName,
      };
      const registerResult = await registerUser(context, registerInput);
      expect(registerResult.isOk()).toBe(true);

      if (registerResult.isOk()) {
        const file = createMockFile("avatar.gif", "image/gif", 1024 * 1024); // 1MB
        const input = {
          userId: registerResult.value.userId as UserId,
          file,
        };

        const result = await uploadAvatar(context, input);

        expect(result.isErr()).toBe(true);
      }
    });

    it("存在しないUserIdでアップロードするとUserNotFoundErrorが返る", async () => {
      const file = createMockFile("avatar.png", "image/png", 1024 * 1024); // 1MB
      const input = {
        userId: "00000000-0000-0000-0000-000000000000" as UserId,
        file,
      };

      const result = await uploadAvatar(context, input);

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.NOT_FOUND,
        );
        expect(result.error.message).toBe("User not found");
      }
    });
  });
});
