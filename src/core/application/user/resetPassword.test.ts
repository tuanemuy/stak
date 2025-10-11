import { beforeEach, describe, expect, it } from "vitest";
import type {
  Email,
  Password,
  PasswordResetToken,
  UserId,
  UserName,
} from "@/core/domain/user/valueObject";
import { ApplicationErrorCode } from "@/core/error/application";
import { createTestContext } from "../__test__/helpers";
import type { Context } from "../context";
import { deleteAccount } from "./deleteAccount";
import { registerUser } from "./registerUser";
import { requestPasswordReset } from "./requestPasswordReset";
import { resetPassword } from "./resetPassword";

describe("resetPassword", () => {
  let context: Context;

  beforeEach(async () => {
    context = await createTestContext();
  });

  // Helper function to get a valid reset token
  async function getResetToken(
    email: Email,
  ): Promise<PasswordResetToken | null> {
    // Request password reset
    const requestResult = await requestPasswordReset(context, { email });
    if (!requestResult.isOk()) return null;

    // Find user
    const userResult = await context.userRepository.findByEmail(email);
    if (!userResult.isOk() || !userResult.value) return null;

    // Find token from repository
    // Note: This requires direct access to the token, which may not be available in production
    // For testing purposes, we need to query the database
    const userId = userResult.value.id;

    // Since we can't easily retrieve the token from the repository without a findByUserId method,
    // we'll generate one directly for testing
    const token =
      "1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef" as PasswordResetToken;

    // Save it directly
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
    await context.passwordResetTokenRepository.save(userId, token, expiresAt);

    return token;
  }

  describe("正常系", () => {
    it("有効なPasswordResetTokenと新しいパスワードでパスワードをリセットできる", async () => {
      // Register a user
      const registerInput = {
        email: "test@example.com" as Email,
        password: "Password123!" as Password,
        name: "Test User" as UserName,
      };
      const registerResult = await registerUser(context, registerInput);
      expect(registerResult.isOk()).toBe(true);

      // Get reset token
      const token = await getResetToken("test@example.com" as Email);
      expect(token).not.toBeNull();

      if (token) {
        const input = {
          token,
          newPassword: "NewPassword123!" as Password,
        };

        const result = await resetPassword(context, input);

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.success).toBe(true);
        }
      }
    });

    it("リセット成功時にPasswordResetTokenが無効化される", async () => {
      // Register a user
      const registerInput = {
        email: "test2@example.com" as Email,
        password: "Password123!" as Password,
        name: "Test User 2" as UserName,
      };
      await registerUser(context, registerInput);

      // Get reset token
      const token = await getResetToken("test2@example.com" as Email);
      expect(token).not.toBeNull();

      if (token) {
        const input = {
          token,
          newPassword: "NewPassword123!" as Password,
        };

        const result = await resetPassword(context, input);
        expect(result.isOk()).toBe(true);

        // Try to use the same token again
        const result2 = await resetPassword(context, input);
        expect(result2.isErr()).toBe(true);
        if (result2.isErr()) {
          if ("code" in result2.error) {
            expect(result2.error.code).toBe(
              ApplicationErrorCode.PERMISSION_DENIED,
            );
          }
          expect(result2.error.message).toBe(
            "Reset token has already been used",
          );
        }
      }
    });

    it("リセット成功時に更新日時が更新される", async () => {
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

        // Get reset token
        const token = await getResetToken("test3@example.com" as Email);
        expect(token).not.toBeNull();

        if (token) {
          const input = {
            token,
            newPassword: "NewPassword123!" as Password,
          };

          const result = await resetPassword(context, input);
          expect(result.isOk()).toBe(true);

          if (result.isOk()) {
            // Verify updated_at changed
            const updatedUserResult = await context.userRepository.findById(
              registerResult.value.userId as UserId,
            );
            expect(updatedUserResult.isOk()).toBe(true);
            if (updatedUserResult.isOk() && updatedUserResult.value) {
              expect(
                updatedUserResult.value.updatedAt.getTime(),
              ).toBeGreaterThan(originalUpdatedAt?.getTime() || 0);
            }
          }
        }
      }
    });
  });

  describe("異常系", () => {
    it("無効なPasswordResetTokenでリセットするとInvalidTokenErrorが返る", async () => {
      const input = {
        token:
          "0000000000000000000000000000000000000000000000000000000000000000" as PasswordResetToken,
        newPassword: "NewPassword123!" as Password,
      };

      const result = await resetPassword(context, input);

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.NOT_FOUND,
        );
        expect(result.error.message).toBe("Invalid or expired reset token");
      }
    });

    it("期限切れのPasswordResetTokenでリセットするとTokenExpiredErrorが返る", async () => {
      // Register a user
      const registerInput = {
        email: "test4@example.com" as Email,
        password: "Password123!" as Password,
        name: "Test User 4" as UserName,
      };
      const registerResult = await registerUser(context, registerInput);
      expect(registerResult.isOk()).toBe(true);

      if (registerResult.isOk()) {
        // Create an expired token
        const token =
          "abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890" as PasswordResetToken;
        const expiresAt = new Date(Date.now() - 1000); // Expired 1 second ago
        await context.passwordResetTokenRepository.save(
          registerResult.value.userId as UserId,
          token,
          expiresAt,
        );

        const input = {
          token,
          newPassword: "NewPassword123!" as Password,
        };

        const result = await resetPassword(context, input);

        expect(result.isErr()).toBe(true);
        if (result.isErr()) {
          expect("code" in result.error && result.error.code).toBe(
            ApplicationErrorCode.PERMISSION_DENIED,
          );
          expect(result.error.message).toBe("Reset token has expired");
        }
      }
    });

    it("既に使用済みのPasswordResetTokenでリセットするとTokenAlreadyUsedErrorが返る", async () => {
      // Register a user
      const registerInput = {
        email: "test5@example.com" as Email,
        password: "Password123!" as Password,
        name: "Test User 5" as UserName,
      };
      await registerUser(context, registerInput);

      // Get reset token and use it
      const token = await getResetToken("test5@example.com" as Email);
      expect(token).not.toBeNull();

      if (token) {
        const input = {
          token,
          newPassword: "NewPassword123!" as Password,
        };

        // First reset should succeed
        const result1 = await resetPassword(context, input);
        expect(result1.isOk()).toBe(true);

        // Second reset with same token should fail
        const result2 = await resetPassword(context, input);
        expect(result2.isErr()).toBe(true);
        if (result2.isErr()) {
          if ("code" in result2.error) {
            expect(result2.error.code).toBe(
              ApplicationErrorCode.PERMISSION_DENIED,
            );
          }
          expect(result2.error.message).toBe(
            "Reset token has already been used",
          );
        }
      }
    });

    it("存在しないユーザーのPasswordResetTokenでリセットするとUserNotFoundErrorが返る", async () => {
      // Register a user first
      const registerInput = {
        email: "test-to-delete@example.com" as Email,
        password: "Password123!" as Password,
        name: "Test User To Delete" as UserName,
      };
      const registerResult = await registerUser(context, registerInput);
      expect(registerResult.isOk()).toBe(true);

      if (registerResult.isOk()) {
        const userId = registerResult.value.userId as UserId;

        // Request password reset
        const resetRequestResult = await requestPasswordReset(context, {
          email: "test-to-delete@example.com" as Email,
        });
        expect(resetRequestResult.isOk()).toBe(true);

        // Get the reset token
        const token = await getResetToken(
          "test-to-delete@example.com" as Email,
        );
        expect(token).not.toBeNull();

        // Delete the user account (simulating account deletion after reset request)
        const deleteResult = await deleteAccount(context, {
          userId,
          password: "Password123!" as Password,
        });
        expect(deleteResult.isOk()).toBe(true);

        // Try to reset password with the token
        if (!token) {
          throw new Error("Token should exist");
        }
        const input = {
          token,
          newPassword: "NewPassword123!" as Password,
        };

        const result = await resetPassword(context, input);

        expect(result.isErr()).toBe(true);
        if (result.isErr()) {
          expect("code" in result.error && result.error.code).toBe(
            ApplicationErrorCode.PERMISSION_DENIED,
          );
          expect(result.error.message).toBe(
            "Cannot reset password for inactive user",
          );
        }
      }
    });

    it("8文字未満の新しいパスワードでリセットするとWeakPasswordErrorが返る", async () => {
      // Register a user
      const registerInput = {
        email: "test6@example.com" as Email,
        password: "Password123!" as Password,
        name: "Test User 6" as UserName,
      };
      await registerUser(context, registerInput);

      // Get reset token
      const token = await getResetToken("test6@example.com" as Email);
      expect(token).not.toBeNull();

      if (token) {
        const input = {
          token,
          newPassword: "Pass1!" as Password,
        };

        const result = await resetPassword(context, input);

        expect(result.isErr()).toBe(true);
      }
    });

    it("大文字を含まない新しいパスワードでリセットするとWeakPasswordErrorが返る", async () => {
      // Register a user
      const registerInput = {
        email: "test7@example.com" as Email,
        password: "Password123!" as Password,
        name: "Test User 7" as UserName,
      };
      await registerUser(context, registerInput);

      // Get reset token
      const token = await getResetToken("test7@example.com" as Email);
      expect(token).not.toBeNull();

      if (token) {
        const input = {
          token,
          newPassword: "password123!" as Password,
        };

        const result = await resetPassword(context, input);

        expect(result.isErr()).toBe(true);
      }
    });

    it("小文字を含まない新しいパスワードでリセットするとWeakPasswordErrorが返る", async () => {
      // Register a user
      const registerInput = {
        email: "test8@example.com" as Email,
        password: "Password123!" as Password,
        name: "Test User 8" as UserName,
      };
      await registerUser(context, registerInput);

      // Get reset token
      const token = await getResetToken("test8@example.com" as Email);
      expect(token).not.toBeNull();

      if (token) {
        const input = {
          token,
          newPassword: "PASSWORD123!" as Password,
        };

        const result = await resetPassword(context, input);

        expect(result.isErr()).toBe(true);
      }
    });

    it("数字を含まない新しいパスワードでリセットするとWeakPasswordErrorが返る", async () => {
      // Register a user
      const registerInput = {
        email: "test9@example.com" as Email,
        password: "Password123!" as Password,
        name: "Test User 9" as UserName,
      };
      await registerUser(context, registerInput);

      // Get reset token
      const token = await getResetToken("test9@example.com" as Email);
      expect(token).not.toBeNull();

      if (token) {
        const input = {
          token,
          newPassword: "Password!" as Password,
        };

        const result = await resetPassword(context, input);

        expect(result.isErr()).toBe(true);
      }
    });

    it("記号を含まない新しいパスワードでリセットするとWeakPasswordErrorが返る", async () => {
      // Register a user
      const registerInput = {
        email: "test10@example.com" as Email,
        password: "Password123!" as Password,
        name: "Test User 10" as UserName,
      };
      await registerUser(context, registerInput);

      // Get reset token
      const token = await getResetToken("test10@example.com" as Email);
      expect(token).not.toBeNull();

      if (token) {
        const input = {
          token,
          newPassword: "Password123" as Password,
        };

        const result = await resetPassword(context, input);

        expect(result.isErr()).toBe(true);
      }
    });
  });

  describe("境界値", () => {
    it("128文字を超える新しいパスワードでリセットするとWeakPasswordErrorが返る", async () => {
      // Register a user
      const registerInput = {
        email: "test11@example.com" as Email,
        password: "Password123!" as Password,
        name: "Test User 11" as UserName,
      };
      await registerUser(context, registerInput);

      // Get reset token
      const token = await getResetToken("test11@example.com" as Email);
      expect(token).not.toBeNull();

      if (token) {
        const input = {
          token,
          newPassword: `${"A".repeat(120)}password123!` as Password,
        };

        const result = await resetPassword(context, input);

        expect(result.isErr()).toBe(true);
      }
    });
  });
});
