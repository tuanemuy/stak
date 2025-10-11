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
import { deleteAccount } from "./deleteAccount";
import { registerUser } from "./registerUser";

describe("deleteAccount", () => {
  let context: Context;

  beforeEach(async () => {
    context = await createTestContext();
  });

  describe("正常系", () => {
    it("有効なパスワードでアカウントを削除できる", async () => {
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
          password: "Password123!" as Password,
        };

        const result = await deleteAccount(context, input);

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.success).toBe(true);
        }
      }
    });

    it("削除成功時にステータスがdeletedに変更される", async () => {
      // Register a user
      const registerInput = {
        email: "test2@example.com" as Email,
        password: "Password123!" as Password,
        name: "Test User 2" as UserName,
      };
      const registerResult = await registerUser(context, registerInput);
      expect(registerResult.isOk()).toBe(true);

      if (registerResult.isOk()) {
        const input = {
          userId: registerResult.value.userId as UserId,
          password: "Password123!" as Password,
        };

        const result = await deleteAccount(context, input);

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          // Verify status changed
          const userResult = await context.userRepository.findById(
            registerResult.value.userId as UserId,
          );
          expect(userResult.isOk()).toBe(true);
          if (userResult.isOk() && userResult.value) {
            expect(userResult.value.status).toBe("deleted");
          }
        }
      }
    });

    it("削除成功時に更新日時が更新される", async () => {
      // Register a user
      const registerInput = {
        email: "test3@example.com" as Email,
        password: "Password123!" as Password,
        name: "Test User 3" as UserName,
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

        const input = {
          userId: registerResult.value.userId as UserId,
          password: "Password123!" as Password,
        };

        const result = await deleteAccount(context, input);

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
    it("誤ったパスワードで削除するとInvalidPasswordErrorが返る", async () => {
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
          password: "WrongPassword123!" as Password,
        };

        const result = await deleteAccount(context, input);

        expect(result.isErr()).toBe(true);
        if (result.isErr()) {
          expect("code" in result.error && result.error.code).toBe(
            ApplicationErrorCode.PERMISSION_DENIED,
          );
          expect(result.error.message).toBe("Password is incorrect");
        }
      }
    });

    it("存在しないUserIdで削除するとUserNotFoundErrorが返る", async () => {
      const input = {
        userId: "00000000-0000-0000-0000-000000000000" as UserId,
        password: "Password123!" as Password,
      };

      const result = await deleteAccount(context, input);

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
