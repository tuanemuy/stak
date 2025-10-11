import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type {
  ProjectDescription,
  ProjectName,
} from "@/core/domain/project/valueObject";
import { createUser } from "@/core/domain/user/entity";
import type {
  Email,
  PasswordHash,
  UserId,
  UserName,
} from "@/core/domain/user/valueObject";
import { createTestContext } from "../__test__/helpers";
import type { Context } from "../context";
import { createProject } from "./createProject";

describe("createProject", () => {
  let context: Context & { cleanup: () => Promise<void> };
  let userId: UserId;

  beforeEach(async () => {
    context = await createTestContext();

    // Create test user
    const userResult = createUser({
      email: "testuser@example.com" as Email,
      passwordHash: "hashedpassword" as PasswordHash,
      name: "Test User" as UserName,
    });

    if (userResult.isOk()) {
      const saveResult = await context.userRepository.save(
        userResult.value.data,
      );
      if (saveResult.isOk()) {
        userId = saveResult.value.id;
      }
    }
  });

  afterEach(async () => {
    await context.cleanup();
  });

  describe("正常系", () => {
    it("有効な名前でプロジェクトを作成できる", async () => {
      const input = {
        ownerId: userId,
        name: "Test Project" as ProjectName,
      };

      const result = await createProject(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.id).toBeDefined();
        expect(result.value.name).toBe("Test Project");
        expect(result.value.ownerId).toBe(userId);
      }
    });

    it("作成成功時にstatusがdraftに設定される", async () => {
      const input = {
        ownerId: userId,
        name: "Draft Project" as ProjectName,
      };

      const result = await createProject(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.status).toBe("draft");
      }
    });

    it("作成成功時にtitle、descriptionが空文字列に設定される", async () => {
      const input = {
        ownerId: userId,
        name: "New Project" as ProjectName,
      };

      const result = await createProject(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.title).toBe("");
        expect(result.value.description).toBe("");
      }
    });

    it("作成成功時にthumbnail、faviconがnullに設定される", async () => {
      const input = {
        ownerId: userId,
        name: "Project Without Images" as ProjectName,
      };

      const result = await createProject(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.thumbnail).toBeNull();
        expect(result.value.favicon).toBeNull();
      }
    });

    it("説明を指定してプロジェクトを作成できる", async () => {
      const input = {
        ownerId: userId,
        name: "Project With Description" as ProjectName,
        description: "This is a test project description" as ProjectDescription,
      };

      const result = await createProject(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.description).toBe(
          "This is a test project description",
        );
      }
    });
  });

  describe("異常系", () => {
    it("空の名前で作成するとInvalidNameErrorが返る", async () => {
      const input = {
        ownerId: userId,
        name: "" as ProjectName,
      };

      const result = await createProject(context, input);

      expect(result.isErr()).toBe(true);
    });
  });

  describe("境界値", () => {
    it("100文字を超える名前で作成するとInvalidNameErrorが返る", async () => {
      const input = {
        ownerId: userId,
        name: "a".repeat(101) as ProjectName,
      };

      const result = await createProject(context, input);

      expect(result.isErr()).toBe(true);
    });

    it("500文字を超える説明で作成するとバリデーションエラーが返る", async () => {
      const input = {
        ownerId: userId,
        name: "Valid Project Name" as ProjectName,
        description: "a".repeat(501) as ProjectDescription,
      };

      const result = await createProject(context, input);

      expect(result.isErr()).toBe(true);
    });
  });
});
