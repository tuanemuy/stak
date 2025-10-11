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
import { getUserProfile } from "./getUserProfile";
import { registerUser } from "./registerUser";

describe("getUserProfile", () => {
  let context: Context;

  beforeEach(async () => {
    context = await createTestContext();
  });

  describe("正常系", () => {
    it("有効なUserIdでユーザープロフィールを取得できる", async () => {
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
        };

        const result = await getUserProfile(context, input);

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.id).toBe(registerResult.value.userId);
          expect(result.value.email).toBe("test@example.com");
          expect(result.value.name).toBe("Test User");
          expect(result.value.status).toBe("active");
        }
      }
    });
  });

  describe("異常系", () => {
    it("存在しないUserIdで取得するとUserNotFoundErrorが返る", async () => {
      const input = {
        userId: "00000000-0000-0000-0000-000000000000" as UserId,
      };

      const result = await getUserProfile(context, input);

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
