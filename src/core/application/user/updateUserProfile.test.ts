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
import { updateUserProfile } from "./updateUserProfile";

describe("updateUserProfile", () => {
  let context: Context;

  beforeEach(async () => {
    context = await createTestContext();
  });

  describe("正常系", () => {
    it("有効な名前でユーザープロフィールを更新できる", async () => {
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
          name: "Updated Name" as UserName,
        };

        const result = await updateUserProfile(context, input);

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.name).toBe("Updated Name");
        }
      }
    });

    it("更新日時が更新される", async () => {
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

        // Update profile
        const input = {
          userId: registerResult.value.userId as UserId,
          name: "Updated Name" as UserName,
        };

        const result = await updateUserProfile(context, input);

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
    it("存在しないUserIdで更新するとUserNotFoundErrorが返る", async () => {
      const input = {
        userId: "00000000-0000-0000-0000-000000000000" as UserId,
        name: "Updated Name" as UserName,
      };

      const result = await updateUserProfile(context, input);

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.NOT_FOUND,
        );
        expect(result.error.message).toBe("User not found");
      }
    });

    it("空の名前で更新するとバリデーションエラーが返る", async () => {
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
          name: "" as UserName,
        };

        const result = await updateUserProfile(context, input);

        expect(result.isErr()).toBe(true);
      }
    });
  });

  describe("境界値", () => {
    it("100文字を超える名前で更新するとバリデーションエラーが返る", async () => {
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
          name: "a".repeat(101) as UserName,
        };

        const result = await updateUserProfile(context, input);

        expect(result.isErr()).toBe(true);
      }
    });
  });
});
