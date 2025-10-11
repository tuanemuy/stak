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
import { authenticateUser } from "./authenticateUser";
import { registerUser } from "./registerUser";

describe("authenticateUser", () => {
  let context: Context;

  beforeEach(async () => {
    context = await createTestContext();
  });

  describe("正常系", () => {
    it("有効なメールアドレスとパスワードで認証できる", async () => {
      // Register a user first
      const registerInput = {
        email: "test@example.com" as Email,
        password: "Password123!" as Password,
        name: "Test User" as UserName,
      };
      await registerUser(context, registerInput);

      // Authenticate with same credentials
      const input = {
        email: "test@example.com" as Email,
        password: "Password123!" as Password,
      };

      const result = await authenticateUser(context, input);

      expect(result.isOk()).toBe(true);
    });

    it("認証成功時にUserId、SessionToken、RefreshTokenが返却される", async () => {
      // Register a user first
      const registerInput = {
        email: "test2@example.com" as Email,
        password: "Password123!" as Password,
        name: "Test User 2" as UserName,
      };
      await registerUser(context, registerInput);

      // Authenticate
      const input = {
        email: "test2@example.com" as Email,
        password: "Password123!" as Password,
      };

      const result = await authenticateUser(context, input);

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

    it("activeステータスのユーザーのみ認証できる", async () => {
      // Register a user
      const registerInput = {
        email: "active@example.com" as Email,
        password: "Password123!" as Password,
        name: "Active User" as UserName,
      };
      const registerResult = await registerUser(context, registerInput);
      expect(registerResult.isOk()).toBe(true);

      // Authenticate
      const input = {
        email: "active@example.com" as Email,
        password: "Password123!" as Password,
      };

      const result = await authenticateUser(context, input);

      expect(result.isOk()).toBe(true);
    });
  });

  describe("異常系", () => {
    it("存在しないメールアドレスで認証するとInvalidCredentialsErrorが返る", async () => {
      const input = {
        email: "nonexistent@example.com" as Email,
        password: "Password123!" as Password,
      };

      const result = await authenticateUser(context, input);

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.NOT_FOUND,
        );
        expect(result.error.message).toBe("Invalid email or password");
      }
    });

    it("誤ったパスワードで認証するとInvalidCredentialsErrorが返る", async () => {
      // Register a user first
      const registerInput = {
        email: "test3@example.com" as Email,
        password: "Password123!" as Password,
        name: "Test User 3" as UserName,
      };
      await registerUser(context, registerInput);

      // Authenticate with wrong password
      const input = {
        email: "test3@example.com" as Email,
        password: "WrongPassword123!" as Password,
      };

      const result = await authenticateUser(context, input);

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.NOT_FOUND,
        );
        expect(result.error.message).toBe("Invalid email or password");
      }
    });

    it("suspendedステータスのユーザーが認証するとInvalidCredentialsErrorが返る", async () => {
      // Register a user
      const registerInput = {
        email: "suspended@example.com" as Email,
        password: "Password123!" as Password,
        name: "Suspended User" as UserName,
      };
      const registerResult = await registerUser(context, registerInput);
      expect(registerResult.isOk()).toBe(true);

      if (registerResult.isOk()) {
        // Update user status to suspended
        const userResult = await context.userRepository.findById(
          registerResult.value.userId as UserId,
        );
        expect(userResult.isOk()).toBe(true);
        if (userResult.isOk() && userResult.value) {
          const user = userResult.value;
          await context.userRepository.save({
            ...user,
            status: "suspended",
          });
        }
      }

      // Try to authenticate
      const input = {
        email: "suspended@example.com" as Email,
        password: "Password123!" as Password,
      };

      const result = await authenticateUser(context, input);

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.NOT_FOUND,
        );
        expect(result.error.message).toBe("Invalid email or password");
      }
    });

    it("deletedステータスのユーザーが認証するとInvalidCredentialsErrorが返る", async () => {
      // Register a user
      const registerInput = {
        email: "deleted@example.com" as Email,
        password: "Password123!" as Password,
        name: "Deleted User" as UserName,
      };
      const registerResult = await registerUser(context, registerInput);
      expect(registerResult.isOk()).toBe(true);

      if (registerResult.isOk()) {
        // Update user status to deleted
        const userResult = await context.userRepository.findById(
          registerResult.value.userId as UserId,
        );
        expect(userResult.isOk()).toBe(true);
        if (userResult.isOk() && userResult.value) {
          const user = userResult.value;
          await context.userRepository.save({
            ...user,
            status: "deleted",
          });
        }
      }

      // Try to authenticate
      const input = {
        email: "deleted@example.com" as Email,
        password: "Password123!" as Password,
      };

      const result = await authenticateUser(context, input);

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.NOT_FOUND,
        );
        expect(result.error.message).toBe("Invalid email or password");
      }
    });
  });
});
