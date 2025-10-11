import { beforeEach, describe, expect, it } from "vitest";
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
import { updateEmail } from "./updateEmail";

describe("updateEmail", () => {
  let context: Context;

  beforeEach(async () => {
    context = await createTestContext();
  });

  describe("正常系", () => {
    it("有効な新しいメールアドレスでメールアドレスを変更できる", async () => {
      // Register a user first
      const registerInput = {
        email: "test@example.com" as Email,
        password: "Password123!" as Password,
        name: "Test User" as UserName,
      };
      const registerResult = await registerUser(context, registerInput);
      expect(registerResult.isOk()).toBe(true);

      if (registerResult.isOk()) {
        const input = {
          userId: registerResult.value.userId as UserId,
          newEmail: "newemail@example.com" as Email,
        };

        const result = await updateEmail(context, input);

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.email).toBe("newemail@example.com");
        }
      }
    });

    it("変更成功時に更新日時が更新される", async () => {
      // Register a user
      const registerInput = {
        email: "test2@example.com" as Email,
        password: "Password123!" as Password,
        name: "Test User 2" as UserName,
      };
      const registerResult = await registerUser(context, registerInput);
      expect(registerResult.isOk()).toBe(true);

      if (registerResult.isOk()) {
        // Get original updated_at
        const userResult = await context.userRepository.findById(
          registerResult.value.userId as UserId,
        );
        expect(userResult.isOk()).toBe(true);
        const originalUpdatedAt =
          userResult.isOk() && userResult.value
            ? userResult.value.updatedAt
            : null;

        // Wait a bit to ensure timestamp difference
        await new Promise((resolve) => setTimeout(resolve, 10));

        // Update email
        const input = {
          userId: registerResult.value.userId as UserId,
          newEmail: "newemail2@example.com" as Email,
        };

        const result = await updateEmail(context, input);

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.updatedAt.getTime()).toBeGreaterThan(
            originalUpdatedAt?.getTime() || 0,
          );
        }
      }
    });
  });

  describe("異常系", () => {
    it("既に使用されているメールアドレスに変更するとEmailAlreadyExistsErrorが返る", async () => {
      // Register two users
      const registerInput1 = {
        email: "user1@example.com" as Email,
        password: "Password123!" as Password,
        name: "User 1" as UserName,
      };
      const registerResult1 = await registerUser(context, registerInput1);
      expect(registerResult1.isOk()).toBe(true);

      const registerInput2 = {
        email: "user2@example.com" as Email,
        password: "Password123!" as Password,
        name: "User 2" as UserName,
      };
      const registerResult2 = await registerUser(context, registerInput2);
      expect(registerResult2.isOk()).toBe(true);

      // Try to change user2's email to user1's email
      if (registerResult2.isOk()) {
        const input = {
          userId: registerResult2.value.userId as UserId,
          newEmail: "user1@example.com" as Email,
        };

        const result = await updateEmail(context, input);

        expect(result.isErr()).toBe(true);
        if (result.isErr()) {
          expect("code" in result.error && result.error.code).toBe(
            ApplicationErrorCode.CONFLICT,
          );
          expect(result.error.message).toBe("Email already exists");
        }
      }
    });

    it("存在しないUserIdで変更するとUserNotFoundErrorが返る", async () => {
      const input = {
        userId: "00000000-0000-0000-0000-000000000000" as UserId,
        newEmail: "newemail@example.com" as Email,
      };

      const result = await updateEmail(context, input);

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.NOT_FOUND,
        );
        expect(result.error.message).toBe("User not found");
      }
    });

    it("RFC5322に準拠しないメールアドレスに変更するとバリデーションエラーが返る", async () => {
      // Register a user
      const registerInput = {
        email: "test3@example.com" as Email,
        password: "Password123!" as Password,
        name: "Test User 3" as UserName,
      };
      const registerResult = await registerUser(context, registerInput);
      expect(registerResult.isOk()).toBe(true);

      if (registerResult.isOk()) {
        const input = {
          userId: registerResult.value.userId as UserId,
          newEmail: "invalid-email" as Email,
        };

        const result = await updateEmail(context, input);

        expect(result.isErr()).toBe(true);
      }
    });
  });

  describe("境界値", () => {
    it("254文字を超えるメールアドレスに変更するとバリデーションエラーが返る", async () => {
      // Register a user
      const registerInput = {
        email: "test4@example.com" as Email,
        password: "Password123!" as Password,
        name: "Test User 4" as UserName,
      };
      const registerResult = await registerUser(context, registerInput);
      expect(registerResult.isOk()).toBe(true);

      if (registerResult.isOk()) {
        const input = {
          userId: registerResult.value.userId as UserId,
          newEmail: `${"a".repeat(250)}@example.com` as Email,
        };

        const result = await updateEmail(context, input);

        expect(result.isErr()).toBe(true);
      }
    });
  });
});
