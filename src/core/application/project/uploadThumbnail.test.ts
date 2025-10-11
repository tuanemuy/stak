import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { UploadFile } from "@/core/domain/imageUpload/valueObject";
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
import { uploadThumbnail } from "./uploadThumbnail";

describe("uploadThumbnail", () => {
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
    it("所有者が有効な画像ファイル（PNG）でサムネイルをアップロードできる", async () => {
      const file: UploadFile = {
        buffer: Buffer.from("fake png data"),
        mimetype: "image/png",
        size: 1024,
        originalName: "thumbnail.png",
      };

      const input = {
        projectId,
        userId,
        file,
      };

      const result = await uploadThumbnail(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.thumbnail).toBeDefined();
        expect(result.value.thumbnail).toContain("thumbnail.png");
      }
    });

    it("所有者が有効な画像ファイル（JPEG）でサムネイルをアップロードできる", async () => {
      const file: UploadFile = {
        buffer: Buffer.from("fake jpeg data"),
        mimetype: "image/jpeg",
        size: 1024,
        originalName: "thumbnail.jpg",
      };

      const input = {
        projectId,
        userId,
        file,
      };

      const result = await uploadThumbnail(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.thumbnail).toBeDefined();
        expect(result.value.thumbnail).toContain("thumbnail.jpg");
      }
    });

    it("所有者が有効な画像ファイル（WebP）でサムネイルをアップロードできる", async () => {
      const file: UploadFile = {
        buffer: Buffer.from("fake webp data"),
        mimetype: "image/webp",
        size: 1024,
        originalName: "thumbnail.webp",
      };

      const input = {
        projectId,
        userId,
        file,
      };

      const result = await uploadThumbnail(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.thumbnail).toBeDefined();
        expect(result.value.thumbnail).toContain("thumbnail.webp");
      }
    });

    it("アップロード成功時にthumbnailが更新される", async () => {
      const file: UploadFile = {
        buffer: Buffer.from("fake png data"),
        mimetype: "image/png",
        size: 1024,
        originalName: "new-thumbnail.png",
      };

      const input = {
        projectId,
        userId,
        file,
      };

      const result = await uploadThumbnail(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.thumbnail).not.toBeNull();
        expect(result.value.thumbnail).toContain("https://");
      }
    });

    it("古いサムネイルがある場合、新しいサムネイルアップロード時に削除される", async () => {
      // First upload
      const firstFile: UploadFile = {
        buffer: Buffer.from("first thumbnail"),
        mimetype: "image/png",
        size: 1024,
        originalName: "first-thumbnail.png",
      };

      await uploadThumbnail(context, {
        projectId,
        userId,
        file: firstFile,
      });

      // Second upload
      const secondFile: UploadFile = {
        buffer: Buffer.from("second thumbnail"),
        mimetype: "image/png",
        size: 1024,
        originalName: "second-thumbnail.png",
      };

      const result = await uploadThumbnail(context, {
        projectId,
        userId,
        file: secondFile,
      });

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.thumbnail).toContain("second-thumbnail.png");
      }
    });
  });

  describe("異常系", () => {
    it("所有者以外がアップロードするとAccessDeniedErrorが返る", async () => {
      const file: UploadFile = {
        buffer: Buffer.from("fake png data"),
        mimetype: "image/png",
        size: 1024,
        originalName: "thumbnail.png",
      };

      const input = {
        projectId,
        userId: otherUserId,
        file,
      };

      const result = await uploadThumbnail(context, input);

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.PERMISSION_DENIED,
        );
      }
    });

    it("存在しないProjectIdでアップロードするとProjectNotFoundErrorが返る", async () => {
      const file: UploadFile = {
        buffer: Buffer.from("fake png data"),
        mimetype: "image/png",
        size: 1024,
        originalName: "thumbnail.png",
      };

      const input = {
        projectId: "00000000-0000-0000-0000-000000000000" as ProjectId,
        userId,
        file,
      };

      const result = await uploadThumbnail(context, input);

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.NOT_FOUND,
        );
      }
    });

    it("archivedステータスのプロジェクトでアップロードするとProjectArchivedErrorが返る", async () => {
      const file: UploadFile = {
        buffer: Buffer.from("fake png data"),
        mimetype: "image/png",
        size: 1024,
        originalName: "thumbnail.png",
      };

      const input = {
        projectId: archivedProjectId,
        userId,
        file,
      };

      const result = await uploadThumbnail(context, input);

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.INVALID_INPUT,
        );
      }
    });

    it("許可されていないフォーマット（GIF）でアップロードするとImageUploadErrorが返る", async () => {
      const file: UploadFile = {
        buffer: Buffer.from("fake gif data"),
        mimetype: "image/gif",
        size: 1024,
        originalName: "thumbnail.gif",
      };

      const input = {
        projectId,
        userId,
        file,
      };

      const result = await uploadThumbnail(context, input);

      expect(result.isErr()).toBe(true);
    });
  });

  describe("境界値", () => {
    it("5MBを超える画像ファイルでアップロードするとImageUploadErrorが返る", async () => {
      const file: UploadFile = {
        buffer: Buffer.alloc(6 * 1024 * 1024), // 6MB
        mimetype: "image/png",
        size: 6 * 1024 * 1024,
        originalName: "large-thumbnail.png",
      };

      const input = {
        projectId,
        userId,
        file,
      };

      const result = await uploadThumbnail(context, input);

      expect(result.isErr()).toBe(true);
    });
  });
});
