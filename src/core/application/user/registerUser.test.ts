import { beforeEach, describe, expect, it } from "vitest";
import type { Email, Password, UserName } from "@/core/domain/user/valueObject";
import { ApplicationErrorCode } from "@/core/error/application";
import { createTestContext } from "../__test__/helpers";
import type { Context } from "../context";
import { registerUser } from "./registerUser";

describe("registerUser", () => {
  let context: Context;

  beforeEach(async () => {
    context = await createTestContext();
  });

  describe("正常系", () => {
    it("有効なメールアドレス・パスワード・名前でユーザー登録できる", async () => {
      const input = {
        email: "test@example.com" as Email,
        password: "Password123!" as Password,
        name: "Test User" as UserName,
      };

      const result = await registerUser(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.userId).toBeDefined();
        expect(typeof result.value.userId).toBe("string");
      }
    });

    it("登録成功時にUserId、SessionToken、RefreshTokenが返却される", async () => {
      const input = {
        email: "test2@example.com" as Email,
        password: "Password123!" as Password,
        name: "Test User 2" as UserName,
      };

      const result = await registerUser(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.userId).toBeDefined();
        expect(result.value.sessionToken).toBeDefined();
        expect(result.value.refreshToken).toBeDefined();
        expect(typeof result.value.userId).toBe("string");
        expect(typeof result.value.sessionToken).toBe("string");
        expect(typeof result.value.refreshToken).toBe("string");
      }
    });

    it("パスワードがハッシュ化されて保存される", async () => {
      const input = {
        email: "test3@example.com" as Email,
        password: "Password123!" as Password,
        name: "Test User 3" as UserName,
      };

      const result = await registerUser(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        // Verify user was saved with hashed password
        const userResult = await context.userRepository.findByEmail(
          input.email,
        );
        expect(userResult.isOk()).toBe(true);
        if (userResult.isOk() && userResult.value) {
          expect(userResult.value.passwordHash).not.toBe(input.password);
          expect(userResult.value.passwordHash.length).toBeGreaterThan(0);

          // Verify password can be verified
          const verifyResult = await context.passwordHashService.verify(
            input.password,
            userResult.value.passwordHash,
          );
          expect(verifyResult.isOk()).toBe(true);
          if (verifyResult.isOk()) {
            expect(verifyResult.value).toBe(true);
          }
        }
      }
    });
  });

  describe("異常系", () => {
    it("既に使用されているメールアドレスで登録するとEmailAlreadyExistsErrorが返る", async () => {
      const input = {
        email: "duplicate@example.com" as Email,
        password: "Password123!" as Password,
        name: "Test User" as UserName,
      };

      // First registration should succeed
      const result1 = await registerUser(context, input);
      expect(result1.isOk()).toBe(true);

      // Second registration with same email should fail
      const result2 = await registerUser(context, input);
      expect(result2.isErr()).toBe(true);
      if (result2.isErr()) {
        if ("code" in result2.error) {
          expect(result2.error.code).toBe(ApplicationErrorCode.CONFLICT);
        }
        expect(result2.error.message).toBe("Email already exists");
      }
    });

    it("8文字未満のパスワードで登録するとInvalidPasswordErrorが返る", async () => {
      const input = {
        email: "test4@example.com" as Email,
        password: "Pass1!" as Password,
        name: "Test User" as UserName,
      };

      const result = await registerUser(context, input);

      expect(result.isErr()).toBe(true);
    });

    it("大文字を含まないパスワードで登録するとInvalidPasswordErrorが返る", async () => {
      const input = {
        email: "test5@example.com" as Email,
        password: "password123!" as Password,
        name: "Test User" as UserName,
      };

      const result = await registerUser(context, input);

      expect(result.isErr()).toBe(true);
    });

    it("小文字を含まないパスワードで登録するとInvalidPasswordErrorが返る", async () => {
      const input = {
        email: "test6@example.com" as Email,
        password: "PASSWORD123!" as Password,
        name: "Test User" as UserName,
      };

      const result = await registerUser(context, input);

      expect(result.isErr()).toBe(true);
    });

    it("数字を含まないパスワードで登録するとInvalidPasswordErrorが返る", async () => {
      const input = {
        email: "test7@example.com" as Email,
        password: "Password!" as Password,
        name: "Test User" as UserName,
      };

      const result = await registerUser(context, input);

      expect(result.isErr()).toBe(true);
    });

    it("記号を含まないパスワードで登録するとInvalidPasswordErrorが返る", async () => {
      const input = {
        email: "test8@example.com" as Email,
        password: "Password123" as Password,
        name: "Test User" as UserName,
      };

      const result = await registerUser(context, input);

      expect(result.isErr()).toBe(true);
    });
  });

  describe("境界値", () => {
    it("128文字を超えるパスワードで登録するとInvalidPasswordErrorが返る", async () => {
      const input = {
        email: "test9@example.com" as Email,
        password: `${"A".repeat(120)}password123!` as Password,
        name: "Test User" as UserName,
      };

      const result = await registerUser(context, input);

      expect(result.isErr()).toBe(true);
    });

    it("空のメールアドレスで登録するとバリデーションエラーが返る", async () => {
      const input = {
        email: "" as Email,
        password: "Password123!" as Password,
        name: "Test User" as UserName,
      };

      const result = await registerUser(context, input);

      expect(result.isErr()).toBe(true);
    });

    it("RFC5322に準拠しないメールアドレスで登録するとバリデーションエラーが返る", async () => {
      const input = {
        email: "invalid-email" as Email,
        password: "Password123!" as Password,
        name: "Test User" as UserName,
      };

      const result = await registerUser(context, input);

      expect(result.isErr()).toBe(true);
    });

    it("254文字を超えるメールアドレスで登録するとバリデーションエラーが返る", async () => {
      const input = {
        email: `${"a".repeat(250)}@example.com` as Email,
        password: "Password123!" as Password,
        name: "Test User" as UserName,
      };

      const result = await registerUser(context, input);

      expect(result.isErr()).toBe(true);
    });

    it("空のユーザー名で登録するとバリデーションエラーが返る", async () => {
      const input = {
        email: "test10@example.com" as Email,
        password: "Password123!" as Password,
        name: "" as UserName,
      };

      const result = await registerUser(context, input);

      expect(result.isErr()).toBe(true);
    });

    it("100文字を超えるユーザー名で登録するとバリデーションエラーが返る", async () => {
      const input = {
        email: "test11@example.com" as Email,
        password: "Password123!" as Password,
        name: "a".repeat(101) as UserName,
      };

      const result = await registerUser(context, input);

      expect(result.isErr()).toBe(true);
    });
  });
});
