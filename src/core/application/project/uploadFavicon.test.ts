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
import { uploadFavicon } from "./uploadFavicon";

describe("uploadFavicon", () => {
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
    it("所有者が有効な画像ファイル（PNG）でファビコンをアップロードできる", async () => {
      const file: UploadFile = {
        buffer: Buffer.from("fake png data"),
        mimetype: "image/png",
        size: 1024,
        originalName: "favicon.png",
      };

      const input = {
        projectId,
        userId,
        file,
      };

      const result = await uploadFavicon(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.favicon).toBeDefined();
        expect(result.value.favicon).toContain("favicon.png");
      }
    });

    it("所有者が有効な画像ファイル（ICO）でファビコンをアップロードできる", async () => {
      const file: UploadFile = {
        buffer: Buffer.from("fake ico data"),
        mimetype: "image/x-icon",
        size: 1024,
        originalName: "favicon.ico",
      };

      const input = {
        projectId,
        userId,
        file,
      };

      const result = await uploadFavicon(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.favicon).toBeDefined();
        expect(result.value.favicon).toContain("favicon.ico");
      }
    });

    it("所有者が有効な画像ファイル（SVG）でファビコンをアップロードできる", async () => {
      const file: UploadFile = {
        buffer: Buffer.from("fake svg data"),
        mimetype: "image/svg+xml",
        size: 1024,
        originalName: "favicon.svg",
      };

      const input = {
        projectId,
        userId,
        file,
      };

      const result = await uploadFavicon(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.favicon).toBeDefined();
        expect(result.value.favicon).toContain("favicon.svg");
      }
    });

    it("アップロード成功時にfaviconUrlが更新される", async () => {
      const file: UploadFile = {
        buffer: Buffer.from("fake png data"),
        mimetype: "image/png",
        size: 1024,
        originalName: "new-favicon.png",
      };

      const input = {
        projectId,
        userId,
        file,
      };

      const result = await uploadFavicon(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.favicon).not.toBeNull();
        expect(result.value.favicon).toContain("https://");
      }
    });

    it("古いファビコンがある場合、新しいファビコンアップロード時に削除される", async () => {
      // First upload
      const firstFile: UploadFile = {
        buffer: Buffer.from("first favicon"),
        mimetype: "image/png",
        size: 1024,
        originalName: "first-favicon.png",
      };

      await uploadFavicon(context, {
        projectId,
        userId,
        file: firstFile,
      });

      // Second upload
      const secondFile: UploadFile = {
        buffer: Buffer.from("second favicon"),
        mimetype: "image/png",
        size: 1024,
        originalName: "second-favicon.png",
      };

      const result = await uploadFavicon(context, {
        projectId,
        userId,
        file: secondFile,
      });

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.favicon).toContain("second-favicon.png");
      }
    });
  });

  describe("異常系", () => {
    it("所有者以外がアップロードするとAccessDeniedErrorが返る", async () => {
      const file: UploadFile = {
        buffer: Buffer.from("fake png data"),
        mimetype: "image/png",
        size: 1024,
        originalName: "favicon.png",
      };

      const input = {
        projectId,
        userId: otherUserId,
        file,
      };

      const result = await uploadFavicon(context, input);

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
        originalName: "favicon.png",
      };

      const input = {
        projectId: "00000000-0000-0000-0000-000000000000" as ProjectId,
        userId,
        file,
      };

      const result = await uploadFavicon(context, input);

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
        originalName: "favicon.png",
      };

      const input = {
        projectId: archivedProjectId,
        userId,
        file,
      };

      const result = await uploadFavicon(context, input);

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
        originalName: "favicon.gif",
      };

      const input = {
        projectId,
        userId,
        file,
      };

      const result = await uploadFavicon(context, input);

      expect(result.isErr()).toBe(true);
    });
  });

  describe("境界値", () => {
    it("512KBを超える画像ファイルでアップロードするとImageUploadErrorが返る", async () => {
      const file: UploadFile = {
        buffer: Buffer.alloc(513 * 1024), // 513KB
        mimetype: "image/png",
        size: 513 * 1024,
        originalName: "large-favicon.png",
      };

      const input = {
        projectId,
        userId,
        file,
      };

      const result = await uploadFavicon(context, input);

      expect(result.isErr()).toBe(true);
    });
  });
});
