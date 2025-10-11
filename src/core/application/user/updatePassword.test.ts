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
import { updatePassword } from "./updatePassword";

describe("updatePassword", () => {
  let context: Context;

  beforeEach(async () => {
    context = await createTestContext();
  });

  describe("正常系", () => {
    it("有効な現在のパスワードと新しいパスワードでパスワードを変更できる", async () => {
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
          currentPassword: "Password123!" as Password,
          newPassword: "NewPassword123!" as Password,
        };

        const result = await updatePassword(context, input);

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.success).toBe(true);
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

        // Update password
        const input = {
          userId: registerResult.value.userId as UserId,
          currentPassword: "Password123!" as Password,
          newPassword: "NewPassword123!" as Password,
        };

        const result = await updatePassword(context, input);

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          // Verify updated_at changed
          const updatedUserResult = await context.userRepository.findById(
            registerResult.value.userId as UserId,
          );
          expect(updatedUserResult.isOk()).toBe(true);
          if (updatedUserResult.isOk() && updatedUserResult.value) {
            expect(updatedUserResult.value.updatedAt.getTime()).toBeGreaterThan(
              originalUpdatedAt?.getTime() || 0,
            );
          }
        }
      }
    });
  });

  describe("異常系", () => {
    it("誤った現在のパスワードで変更するとInvalidPasswordErrorが返る", async () => {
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
          currentPassword: "WrongPassword123!" as Password,
          newPassword: "NewPassword123!" as Password,
        };

        const result = await updatePassword(context, input);

        expect(result.isErr()).toBe(true);
        if (result.isErr()) {
          expect("code" in result.error && result.error.code).toBe(
            ApplicationErrorCode.PERMISSION_DENIED,
          );
          expect(result.error.message).toBe("Current password is incorrect");
        }
      }
    });

    it("存在しないUserIdで変更するとUserNotFoundErrorが返る", async () => {
      const input = {
        userId: "00000000-0000-0000-0000-000000000000" as UserId,
        currentPassword: "Password123!" as Password,
        newPassword: "NewPassword123!" as Password,
      };

      const result = await updatePassword(context, input);

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.NOT_FOUND,
        );
        expect(result.error.message).toBe("User not found");
      }
    });

    it("8文字未満の新しいパスワードに変更するとWeakPasswordErrorが返る", async () => {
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
          currentPassword: "Password123!" as Password,
          newPassword: "Pass1!" as Password,
        };

        const result = await updatePassword(context, input);

        expect(result.isErr()).toBe(true);
      }
    });

    it("大文字を含まない新しいパスワードに変更するとWeakPasswordErrorが返る", async () => {
      // Register a user
      const registerInput = {
        email: "test5@example.com" as Email,
        password: "Password123!" as Password,
        name: "Test User 5" as UserName,
      };
      const registerResult = await registerUser(context, registerInput);
      expect(registerResult.isOk()).toBe(true);

      if (registerResult.isOk()) {
        const input = {
          userId: registerResult.value.userId as UserId,
          currentPassword: "Password123!" as Password,
          newPassword: "password123!" as Password,
        };

        const result = await updatePassword(context, input);

        expect(result.isErr()).toBe(true);
      }
    });

    it("小文字を含まない新しいパスワードに変更するとWeakPasswordErrorが返る", async () => {
      // Register a user
      const registerInput = {
        email: "test6@example.com" as Email,
        password: "Password123!" as Password,
        name: "Test User 6" as UserName,
      };
      const registerResult = await registerUser(context, registerInput);
      expect(registerResult.isOk()).toBe(true);

      if (registerResult.isOk()) {
        const input = {
          userId: registerResult.value.userId as UserId,
          currentPassword: "Password123!" as Password,
          newPassword: "PASSWORD123!" as Password,
        };

        const result = await updatePassword(context, input);

        expect(result.isErr()).toBe(true);
      }
    });

    it("数字を含まない新しいパスワードに変更するとWeakPasswordErrorが返る", async () => {
      // Register a user
      const registerInput = {
        email: "test7@example.com" as Email,
        password: "Password123!" as Password,
        name: "Test User 7" as UserName,
      };
      const registerResult = await registerUser(context, registerInput);
      expect(registerResult.isOk()).toBe(true);

      if (registerResult.isOk()) {
        const input = {
          userId: registerResult.value.userId as UserId,
          currentPassword: "Password123!" as Password,
          newPassword: "Password!" as Password,
        };

        const result = await updatePassword(context, input);

        expect(result.isErr()).toBe(true);
      }
    });

    it("記号を含まない新しいパスワードに変更するとWeakPasswordErrorが返る", async () => {
      // Register a user
      const registerInput = {
        email: "test8@example.com" as Email,
        password: "Password123!" as Password,
        name: "Test User 8" as UserName,
      };
      const registerResult = await registerUser(context, registerInput);
      expect(registerResult.isOk()).toBe(true);

      if (registerResult.isOk()) {
        const input = {
          userId: registerResult.value.userId as UserId,
          currentPassword: "Password123!" as Password,
          newPassword: "Password123" as Password,
        };

        const result = await updatePassword(context, input);

        expect(result.isErr()).toBe(true);
      }
    });
  });

  describe("境界値", () => {
    it("128文字を超える新しいパスワードに変更するとWeakPasswordErrorが返る", async () => {
      // Register a user
      const registerInput = {
        email: "test9@example.com" as Email,
        password: "Password123!" as Password,
        name: "Test User 9" as UserName,
      };
      const registerResult = await registerUser(context, registerInput);
      expect(registerResult.isOk()).toBe(true);

      if (registerResult.isOk()) {
        const input = {
          userId: registerResult.value.userId as UserId,
          currentPassword: "Password123!" as Password,
          newPassword: `${"A".repeat(120)}password123!` as Password,
        };

        const result = await updatePassword(context, input);

        expect(result.isErr()).toBe(true);
      }
    });
  });
});
