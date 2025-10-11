import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type {
  ProjectDescription,
  ProjectId,
  ProjectName,
  ProjectTitle,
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
import { updatePublishStatus } from "./updatePublishStatus";

describe("updatePublishStatus", () => {
  let context: Context & { cleanup: () => Promise<void> };
  let userId: UserId;
  let otherUserId: UserId;
  let projectId: ProjectId;
  let projectWithMetadataId: ProjectId;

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

    // Create project with metadata
    const projectWithMetadataResult = await createProject(context, {
      ownerId: userId,
      name: "Project With Metadata" as ProjectName,
    });

    if (projectWithMetadataResult.isOk()) {
      projectWithMetadataId = projectWithMetadataResult.value.id;
      const updatedProject = {
        ...projectWithMetadataResult.value,
        title: "Project Title" as ProjectTitle,
        description:
          "Project description with sufficient content" as ProjectDescription,
      };
      await context.projectRepository.save(updatedProject);
    }
  });

  afterEach(async () => {
    await context.cleanup();
  });

  describe("正常系", () => {
    it("所有者がプロジェクトをdraftからpublishedに変更できる（title、descriptionが設定されている場合）", async () => {
      const input = {
        projectId: projectWithMetadataId,
        userId,
        status: "published" as const,
      };

      const result = await updatePublishStatus(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.project.status).toBe("published");
      }
    });

    it("所有者がプロジェクトをpublishedからarchivedに変更できる", async () => {
      // First publish the project
      await updatePublishStatus(context, {
        projectId: projectWithMetadataId,
        userId,
        status: "published" as const,
      });

      // Then archive it
      const input = {
        projectId: projectWithMetadataId,
        userId,
        status: "archived" as const,
      };

      const result = await updatePublishStatus(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.project.status).toBe("archived");
      }
    });

    it("statusをpublishedに変更成功時に更新日時が更新される", async () => {
      // Get original updatedAt
      const originalProject = await context.projectRepository.findById(
        projectWithMetadataId,
      );
      let originalUpdatedAt: Date | undefined;
      if (originalProject.isOk() && originalProject.value) {
        originalUpdatedAt = originalProject.value.updatedAt;
      }

      // Wait a bit to ensure different timestamp
      await new Promise((resolve) => setTimeout(resolve, 10));

      const input = {
        projectId: projectWithMetadataId,
        userId,
        status: "published" as const,
      };

      const result = await updatePublishStatus(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk() && originalUpdatedAt) {
        expect(result.value.project.updatedAt.getTime()).toBeGreaterThan(
          originalUpdatedAt.getTime(),
        );
      }
    });

    it("thumbnailが未設定でpublishedに変更すると警告が返される（処理は継続）", async () => {
      const input = {
        projectId: projectWithMetadataId,
        userId,
        status: "published" as const,
      };

      const result = await updatePublishStatus(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.project.status).toBe("published");
        expect(result.value.warnings.length).toBeGreaterThan(0);
        expect(result.value.warnings[0].field).toBe("thumbnail");
      }
    });
  });

  describe("異常系", () => {
    it("titleが未設定でpublishedに変更するとIncompleteMetadataErrorが返る", async () => {
      // Create project with description but no title
      const updatedProject =
        await context.projectRepository.findById(projectId);
      if (updatedProject.isOk() && updatedProject.value) {
        await context.projectRepository.save({
          ...updatedProject.value,
          description: "Description only" as ProjectDescription,
        });
      }

      const input = {
        projectId,
        userId,
        status: "published" as const,
      };

      const result = await updatePublishStatus(context, input);

      expect(result.isErr()).toBe(true);
    });

    it("descriptionが未設定でpublishedに変更するとIncompleteMetadataErrorが返る", async () => {
      // Create project with title but no description
      const updatedProject =
        await context.projectRepository.findById(projectId);
      if (updatedProject.isOk() && updatedProject.value) {
        await context.projectRepository.save({
          ...updatedProject.value,
          title: "Title only" as ProjectTitle,
        });
      }

      const input = {
        projectId,
        userId,
        status: "published" as const,
      };

      const result = await updatePublishStatus(context, input);

      expect(result.isErr()).toBe(true);
    });

    it("所有者以外が変更するとAccessDeniedErrorが返る", async () => {
      const input = {
        projectId: projectWithMetadataId,
        userId: otherUserId,
        status: "published" as const,
      };

      const result = await updatePublishStatus(context, input);

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.PERMISSION_DENIED,
        );
      }
    });

    it("存在しないProjectIdで変更するとProjectNotFoundErrorが返る", async () => {
      const input = {
        projectId: "00000000-0000-0000-0000-000000000000" as ProjectId,
        userId,
        status: "published" as const,
      };

      const result = await updatePublishStatus(context, input);

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.NOT_FOUND,
        );
      }
    });
  });
});
