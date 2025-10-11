import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type {
  ProjectDescription,
  ProjectId,
  ProjectName,
} from "@/core/domain/project/valueObject";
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
import { updateProject } from "./updateProject";

describe("updateProject", () => {
  let context: Context & { cleanup: () => Promise<void> };
  let userId: UserId;
  let otherUserId: UserId;
  let projectId: ProjectId;
  let archivedProjectId: ProjectId;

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

    // Create archived project
    const archivedProjectResult = await createProject(context, {
      ownerId: userId,
      name: "Archived Project" as ProjectName,
    });

    if (archivedProjectResult.isOk()) {
      archivedProjectId = archivedProjectResult.value.id;
      const archivedProject = {
        ...archivedProjectResult.value,
        status: "archived" as const,
      };
      await context.projectRepository.save(archivedProject);
    }
  });

  afterEach(async () => {
    await context.cleanup();
  });

  describe("正常系", () => {
    it("所有者がプロジェクト情報を更新できる", async () => {
      const input = {
        projectId,
        userId,
        name: "Updated Project" as ProjectName,
        description: "Updated description" as ProjectDescription,
      };

      const result = await updateProject(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.name).toBe("Updated Project");
        expect(result.value.description).toBe("Updated description");
      }
    });

    it("名前を更新できる", async () => {
      const input = {
        projectId,
        userId,
        name: "New Name" as ProjectName,
      };

      const result = await updateProject(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.name).toBe("New Name");
      }
    });

    it("説明を更新できる", async () => {
      const input = {
        projectId,
        userId,
        description: "New description" as ProjectDescription,
      };

      const result = await updateProject(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.description).toBe("New description");
      }
    });

    it("更新成功時に更新日時が更新される", async () => {
      // Get original updatedAt
      const originalProject =
        await context.projectRepository.findById(projectId);
      let originalUpdatedAt: Date | undefined;
      if (originalProject.isOk() && originalProject.value) {
        originalUpdatedAt = originalProject.value.updatedAt;
      }

      // Wait a bit to ensure different timestamp
      await new Promise((resolve) => setTimeout(resolve, 10));

      const input = {
        projectId,
        userId,
        name: "Updated Name" as ProjectName,
      };

      const result = await updateProject(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk() && originalUpdatedAt) {
        expect(result.value.updatedAt.getTime()).toBeGreaterThan(
          originalUpdatedAt.getTime(),
        );
      }
    });
  });

  describe("異常系", () => {
    it("所有者以外が更新するとAccessDeniedErrorが返る", async () => {
      const input = {
        projectId,
        userId: otherUserId,
        name: "Updated by other user" as ProjectName,
      };

      const result = await updateProject(context, input);

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.PERMISSION_DENIED,
        );
      }
    });

    it("存在しないProjectIdで更新するとProjectNotFoundErrorが返る", async () => {
      const input = {
        projectId: "00000000-0000-0000-0000-000000000000" as ProjectId,
        userId,
        name: "Updated Name" as ProjectName,
      };

      const result = await updateProject(context, input);

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.NOT_FOUND,
        );
      }
    });

    it("archivedステータスのプロジェクトを更新するとProjectArchivedErrorが返る", async () => {
      const input = {
        projectId: archivedProjectId,
        userId,
        name: "Try to update archived" as ProjectName,
      };

      const result = await updateProject(context, input);

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.INVALID_INPUT,
        );
      }
    });

    it("空の名前で更新するとInvalidNameErrorが返る", async () => {
      const input = {
        projectId,
        userId,
        name: "" as ProjectName,
      };

      const result = await updateProject(context, input);

      expect(result.isErr()).toBe(true);
    });
  });

  describe("境界値", () => {
    it("100文字を超える名前で更新するとInvalidNameErrorが返る", async () => {
      const input = {
        projectId,
        userId,
        name: "a".repeat(101) as ProjectName,
      };

      const result = await updateProject(context, input);

      expect(result.isErr()).toBe(true);
    });

    it("500文字を超える説明で更新するとバリデーションエラーが返る", async () => {
      const input = {
        projectId,
        userId,
        description: "a".repeat(501) as ProjectDescription,
      };

      const result = await updateProject(context, input);

      expect(result.isErr()).toBe(true);
    });
  });
});
