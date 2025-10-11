import { beforeEach, describe, expect, it } from "vitest";
import { createPageName, createPagePath } from "@/core/domain/page/valueObject";
import { createProject } from "@/core/domain/project/entity";
import type {
  ProjectDescription,
  ProjectName,
} from "@/core/domain/project/valueObject";
import { createUser } from "@/core/domain/user/entity";
import type {
  Email,
  PasswordHash,
  UserName,
} from "@/core/domain/user/valueObject";
import { ApplicationErrorCode } from "@/core/error/application";
import { createTestContext } from "../__test__/helpers";
import type { Context } from "../context";
import { createPage } from "./createPage";
import { listPages } from "./listPages";

describe("listPages", () => {
  let context: Context;
  let userId: string;
  let projectId: string;
  let otherUserId: string;

  beforeEach(async () => {
    context = await createTestContext();

    // Create test user
    const userResult = createUser({
      email: "owner@example.com" as Email,
      passwordHash: "hashedpassword" as PasswordHash,
      name: "Owner User" as UserName,
    });

    if (userResult.isOk()) {
      const saveUserResult = await context.userRepository.save(
        userResult.value.data,
      );
      if (saveUserResult.isOk()) {
        userId = saveUserResult.value.id;
      }
    }

    // Create another user for access control tests
    const otherUserResult = createUser({
      email: "other@example.com" as Email,
      passwordHash: "hashedpassword" as PasswordHash,
      name: "Other User" as UserName,
    });

    if (otherUserResult.isOk()) {
      const saveOtherUserResult = await context.userRepository.save(
        otherUserResult.value.data,
      );
      if (saveOtherUserResult.isOk()) {
        otherUserId = saveOtherUserResult.value.id;
      }
    }

    // Create test project
    const projectResult = createProject({
      // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
      ownerId: userId as any,
      name: "Test Project" as ProjectName,
      description: "Test Description" as ProjectDescription,
    });

    if (projectResult.isOk()) {
      const saveProjectResult = await context.projectRepository.save(
        projectResult.value.data,
      );
      if (saveProjectResult.isOk()) {
        projectId = saveProjectResult.value.id;
      }
    }

    // Create multiple test pages
    await createPage(context, {
      // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
      projectId: projectId as any,
      // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
      userId: userId as any,
      name: createPageName("Page A"),
      path: createPagePath("/page-a"),
      parentPageId: null,
    });

    await createPage(context, {
      // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
      projectId: projectId as any,
      // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
      userId: userId as any,
      name: createPageName("Page B"),
      path: createPagePath("/page-b"),
      parentPageId: null,
    });

    await createPage(context, {
      // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
      projectId: projectId as any,
      // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
      userId: userId as any,
      name: createPageName("Page C"),
      path: createPagePath("/page-c"),
      parentPageId: null,
    });
  });

  describe("正常系", () => {
    it("所有者がプロジェクト内のページ一覧を取得できる", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        projectId: projectId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
      };

      const result = await listPages(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.items.length).toBe(3);
        expect(result.value.total).toBe(3);
      }
    });

    it("検索クエリを適用してページ一覧を取得できる", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        projectId: projectId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
        filter: {
          query: "Page A",
        },
      };

      const result = await listPages(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.items.length).toBeGreaterThan(0);
        const hasPageA = result.value.items.some(
          (page) => page.name === "Page A",
        );
        expect(hasPageA).toBe(true);
      }
    });

    it("ソート（表示順序）を適用してページ一覧を取得できる", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        projectId: projectId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
        filter: {
          sortBy: "order" as const,
          sortOrder: "asc" as const,
        },
      };

      const result = await listPages(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.items.length).toBe(3);
        // Verify items are sorted by order
        for (let i = 0; i < result.value.items.length - 1; i++) {
          expect(result.value.items[i].order).toBeLessThanOrEqual(
            result.value.items[i + 1].order,
          );
        }
      }
    });

    it("ソート（作成日時）を適用してページ一覧を取得できる", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        projectId: projectId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
        filter: {
          sortBy: "createdAt" as const,
          sortOrder: "desc" as const,
        },
      };

      const result = await listPages(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.items.length).toBe(3);
      }
    });

    it("ソート（更新日時）を適用してページ一覧を取得できる", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        projectId: projectId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
        filter: {
          sortBy: "updatedAt" as const,
          sortOrder: "desc" as const,
        },
      };

      const result = await listPages(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.items.length).toBe(3);
      }
    });

    it("ソート（名前）を適用してページ一覧を取得できる", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        projectId: projectId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
        filter: {
          sortBy: "name" as const,
          sortOrder: "asc" as const,
        },
      };

      const result = await listPages(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.items.length).toBe(3);
        // Verify items are sorted by name
        const names = result.value.items.map((page) => page.name);
        const sortedNames = [...names].sort();
        expect(names).toEqual(sortedNames);
      }
    });

    it("ページネーションを適用してページ一覧を取得できる", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        projectId: projectId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
        pagination: {
          page: 1,
          limit: 2,
        },
      };

      const result = await listPages(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.items.length).toBe(2);
        expect(result.value.total).toBe(3);
        expect(result.value.page).toBe(1);
        expect(result.value.limit).toBe(2);
      }
    });
  });

  describe("異常系", () => {
    it("所有者以外が取得するとAccessDeniedErrorが返る", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        projectId: projectId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: otherUserId as any,
      };

      const result = await listPages(context, input);

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.PERMISSION_DENIED,
        );
      }
    });

    it("存在しないProjectIdで取得するとProjectNotFoundErrorが返る", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        projectId: "00000000-0000-0000-0000-000000000000" as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
      };

      const result = await listPages(context, input);

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.NOT_FOUND,
        );
      }
    });
  });
});
