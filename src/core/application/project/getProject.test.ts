import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { ProjectId, ProjectName } from "@/core/domain/project/valueObject";
import { createUser } from "@/core/domain/user/entity";
import type {
  Email,
  PasswordHash,
  UserId,
  UserName,
} from "@/core/domain/user/valueObject";
import { ApplicationErrorCode } from "@/core/error/application";
import { createTestContext } from "../__test__/helpers";
import type { Context } from "../context";
import { createProject } from "./createProject";
import { getProject } from "./getProject";

describe("getProject", () => {
  let context: Context & { cleanup: () => Promise<void> };
  let userId: UserId;
  let otherUserId: UserId;
  let projectId: ProjectId;

  beforeEach(async () => {
    context = await createTestContext();

    // Create test users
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

    const otherUserResult = createUser({
      email: "otheruser@example.com" as Email,
      passwordHash: "hashedpassword" as PasswordHash,
      name: "Other User" as UserName,
    });

    if (otherUserResult.isOk()) {
      const saveResult = await context.userRepository.save(
        otherUserResult.value.data,
      );
      if (saveResult.isOk()) {
        otherUserId = saveResult.value.id;
      }
    }

    // Create test project
    const projectResult = await createProject(context, {
      ownerId: userId,
      name: "Test Project" as ProjectName,
    });

    if (projectResult.isOk()) {
      projectId = projectResult.value.id;
    }
  });

  afterEach(async () => {
    await context.cleanup();
  });

  describe("正常系", () => {
    it("所有者が自身のプロジェクトを取得できる", async () => {
      const input = {
        projectId,
        userId,
      };

      const result = await getProject(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.id).toBe(projectId);
        expect(result.value.ownerId).toBe(userId);
        expect(result.value.name).toBe("Test Project");
      }
    });
  });

  describe("異常系", () => {
    it("所有者以外が取得するとAccessDeniedErrorが返る", async () => {
      const input = {
        projectId,
        userId: otherUserId,
      };

      const result = await getProject(context, input);

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.PERMISSION_DENIED,
        );
      }
    });

    it("存在しないProjectIdで取得するとProjectNotFoundErrorが返る", async () => {
      const input = {
        projectId: "00000000-0000-0000-0000-000000000000" as ProjectId,
        userId,
      };

      const result = await getProject(context, input);

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.NOT_FOUND,
        );
      }
    });
  });
});
