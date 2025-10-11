import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type {
  ProjectDescription,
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
import { createTestContext } from "../__test__/helpers";
import type { Context } from "../context";
import { createProject } from "./createProject";
import { listProjects } from "./listProjects";
import { updateProject } from "./updateProject";
import { updatePublishStatus } from "./updatePublishStatus";

describe("listProjects", () => {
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
    it("所有するプロジェクト一覧を取得できる", async () => {
      // Create multiple projects
      await createProject(context, {
        ownerId: userId,
        name: "Project 1" as ProjectName,
      });
      await createProject(context, {
        ownerId: userId,
        name: "Project 2" as ProjectName,
      });
      await createProject(context, {
        ownerId: userId,
        name: "Project 3" as ProjectName,
      });

      const input = {
        userId,
      };

      const result = await listProjects(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.items.length).toBe(3);
        expect(result.value.total).toBe(3);
      }
    });

    it("フィルタリング（ステータス）を適用してプロジェクト一覧を取得できる", async () => {
      // Create draft projects
      const _project1 = await createProject(context, {
        ownerId: userId,
        name: "Draft Project" as ProjectName,
      });

      // Create published project
      const project2 = await createProject(context, {
        ownerId: userId,
        name: "Published Project" as ProjectName,
      });

      if (project2.isOk()) {
        // Update project to have required metadata for publishing
        const updatedProject = {
          ...project2.value,
          title: "Published Project Title" as ProjectTitle,
          description: "Published project description" as ProjectDescription,
        };
        await context.projectRepository.save(updatedProject);

        await updatePublishStatus(context, {
          projectId: project2.value.id,
          userId,
          status: "published",
        });
      }

      const input = {
        userId,
        filter: {
          status: "published" as const,
        },
      };

      const result = await listProjects(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.items.length).toBe(1);
        expect(result.value.items[0].status).toBe("published");
      }
    });

    it("検索クエリを適用してプロジェクト一覧を取得できる", async () => {
      await createProject(context, {
        ownerId: userId,
        name: "JavaScript Project" as ProjectName,
      });
      await createProject(context, {
        ownerId: userId,
        name: "TypeScript Project" as ProjectName,
      });
      await createProject(context, {
        ownerId: userId,
        name: "Python Project" as ProjectName,
      });

      const input = {
        userId,
        filter: {
          query: "Script",
        },
      };

      const result = await listProjects(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.items.length).toBe(2);
      }
    });

    it("ソート（作成日時）を適用してプロジェクト一覧を取得できる", async () => {
      await createProject(context, {
        ownerId: userId,
        name: "Project A" as ProjectName,
      });
      // Wait a bit to ensure different timestamps
      await new Promise((resolve) => setTimeout(resolve, 10));
      await createProject(context, {
        ownerId: userId,
        name: "Project B" as ProjectName,
      });

      const input = {
        userId,
        filter: {
          sortBy: "createdAt" as const,
          sortOrder: "desc" as const,
        },
      };

      const result = await listProjects(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.items[0].name).toBe("Project B");
      }
    });

    it("ソート（更新日時）を適用してプロジェクト一覧を取得できる", async () => {
      const project1 = await createProject(context, {
        ownerId: userId,
        name: "Project 1" as ProjectName,
      });
      const _project2 = await createProject(context, {
        ownerId: userId,
        name: "Project 2" as ProjectName,
      });

      // Update project1 to change its updatedAt
      if (project1.isOk()) {
        await new Promise((resolve) => setTimeout(resolve, 100));
        await updateProject(context, {
          projectId: project1.value.id,
          userId,
          name: "Updated Project 1" as ProjectName,
        });
      }

      const input = {
        userId,
        filter: {
          sortBy: "updatedAt" as const,
          sortOrder: "desc" as const,
        },
      };

      const result = await listProjects(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.items[0].name).toBe("Updated Project 1");
      }
    });

    it("ソート（名前）を適用してプロジェクト一覧を取得できる", async () => {
      await createProject(context, {
        ownerId: userId,
        name: "Zebra Project" as ProjectName,
      });
      await createProject(context, {
        ownerId: userId,
        name: "Alpha Project" as ProjectName,
      });
      await createProject(context, {
        ownerId: userId,
        name: "Beta Project" as ProjectName,
      });

      const input = {
        userId,
        filter: {
          sortBy: "name" as const,
          sortOrder: "asc" as const,
        },
      };

      const result = await listProjects(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.items[0].name).toBe("Alpha Project");
        expect(result.value.items[1].name).toBe("Beta Project");
        expect(result.value.items[2].name).toBe("Zebra Project");
      }
    });

    it("ページネーションを適用してプロジェクト一覧を取得できる", async () => {
      // Create 5 projects
      for (let i = 1; i <= 5; i++) {
        await createProject(context, {
          ownerId: userId,
          name: `Project ${i}` as ProjectName,
        });
      }

      const input = {
        userId,
        pagination: {
          page: 1,
          limit: 2,
        },
      };

      const result = await listProjects(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.items.length).toBe(2);
        expect(result.value.total).toBe(5);
      }
    });
  });
});
