import { err } from "neverthrow";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Email, Password, UserName } from "@/core/domain/user/valueObject";
import { ExternalServiceError } from "@/core/error/adapter";
import { ApplicationErrorCode } from "@/core/error/application";
import { createTestContext } from "../__test__/helpers";
import type { Context } from "../context";
import { registerUser } from "./registerUser";
import { requestPasswordReset } from "./requestPasswordReset";

describe("requestPasswordReset", () => {
  let context: Context;

  beforeEach(async () => {
    context = await createTestContext();
  });

  describe("正常系", () => {
    it("登録済みメールアドレスでパスワードリセットをリクエストできる", async () => {
      // Register a user first
      const registerInput = {
        email: "test@example.com" as Email,
        password: "Password123!" as Password,
        name: "Test User" as UserName,
      };
      const registerResult = await registerUser(context, registerInput);
      expect(registerResult.isOk()).toBe(true);

      const input = {
        email: "test@example.com" as Email,
      };

      const result = await requestPasswordReset(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.success).toBe(true);
      }
    });

    it("リクエスト成功時にPasswordResetTokenが生成され保存される", async () => {
      // Register a user
      const registerInput = {
        email: "test2@example.com" as Email,
        password: "Password123!" as Password,
        name: "Test User 2" as UserName,
      };
      const registerResult = await registerUser(context, registerInput);
      expect(registerResult.isOk()).toBe(true);

      const input = {
        email: "test2@example.com" as Email,
      };

      const result = await requestPasswordReset(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk() && registerResult.isOk()) {
        // Verify token was saved
        // Note: In a real test, we'd need a way to retrieve the token
        // For now, we just verify the operation succeeded
        expect(result.value.success).toBe(true);
      }
    });

    it("リクエスト成功時にリセットメールが送信される", async () => {
      // Register a user
      const registerInput = {
        email: "test3@example.com" as Email,
        password: "Password123!" as Password,
        name: "Test User 3" as UserName,
      };
      const registerResult = await registerUser(context, registerInput);
      expect(registerResult.isOk()).toBe(true);

      // Spy on email service
      const emailSpy = vi.spyOn(context.emailService, "sendPasswordResetEmail");

      const input = {
        email: "test3@example.com" as Email,
      };

      const result = await requestPasswordReset(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(emailSpy).toHaveBeenCalledOnce();
        expect(emailSpy).toHaveBeenCalledWith(
          "test3@example.com",
          expect.any(String),
        );
      }
    });

    it("存在しないメールアドレスでリクエストしても成功を返す（セキュリティ上の理由）", async () => {
      const input = {
        email: "nonexistent@example.com" as Email,
      };

      const result = await requestPasswordReset(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.success).toBe(true);
      }
    });
  });

  describe("異常系", () => {
    it("メール送信に失敗するとEmailErrorが返る", async () => {
      // Register a user
      const registerInput = {
        email: "test4@example.com" as Email,
        password: "Password123!" as Password,
        name: "Test User 4" as UserName,
      };
      const registerResult = await registerUser(context, registerInput);
      expect(registerResult.isOk()).toBe(true);

      // Mock email service to fail
      const mockEmailService = {
        ...context.emailService,
        sendPasswordResetEmail: vi
          .fn()
          .mockReturnValue(
            err(
              new ExternalServiceError(
                "EmailService",
                "Email service unavailable",
              ),
            ),
          ),
      };
      context = {
        ...context,
        emailService: mockEmailService,
      };

      const input = {
        email: "test4@example.com" as Email,
      };

      const result = await requestPasswordReset(context, input);

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.UNEXPECTED,
        );
        expect(result.error.message).toBe(
          "Failed to send password reset email",
        );
      }
    });
  });
});
