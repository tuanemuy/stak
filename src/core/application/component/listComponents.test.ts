import { beforeEach, describe, expect, it } from "vitest";
import { createComponent } from "@/core/domain/component/entity";
import type {
  ComponentCategory,
  ComponentDescription,
  ComponentName,
  ComponentTag,
} from "@/core/domain/component/valueObject";
import { createUser } from "@/core/domain/user/entity";
import type {
  Email,
  PasswordHash,
  UserId,
  UserName,
} from "@/core/domain/user/valueObject";
import { createTestContext } from "../__test__/helpers";
import type { Context } from "../context";
import { listComponents } from "./listComponents";

describe("listComponents", () => {
  let context: Context;
  let testUserId: UserId;

  beforeEach(async () => {
    context = await createTestContext();

    // Create a test user
    const userResult = createUser({
      email: "test@example.com" as Email,
      passwordHash: "hashedPassword123" as PasswordHash,
      name: "Test User" as UserName,
    });
    if (userResult.isOk()) {
      const saveResult = await context.userRepository.save(
        userResult.value.data,
      );
      if (saveResult.isOk()) {
        testUserId = saveResult.value.id;
      }
    }
  });

  describe("正常系", () => {
    it("所有するコンポーネント一覧を取得できる", async () => {
      // Create multiple components
      const component1Result = createComponent({
        ownerId: testUserId,
        name: "Component 1" as ComponentName,
        description: "Description 1" as ComponentDescription,
        category: "layout" as ComponentCategory,
        tags: ["tag1" as ComponentTag],
      });

      const component2Result = createComponent({
        ownerId: testUserId,
        name: "Component 2" as ComponentName,
        description: "Description 2" as ComponentDescription,
        category: "content" as ComponentCategory,
        tags: ["tag2" as ComponentTag],
      });

      if (component1Result.isOk() && component2Result.isOk()) {
        await context.componentRepository.save(component1Result.value.data);
        await context.componentRepository.save(component2Result.value.data);

        const result = await listComponents(context, {
          userId: testUserId,
        });

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.items.length).toBeGreaterThanOrEqual(2);
          expect(result.value.total).toBeGreaterThanOrEqual(2);
        }
      }
    });

    it("フィルタリング（カテゴリ）を適用してコンポーネント一覧を取得できる", async () => {
      // Create components with different categories
      const layoutComponentResult = createComponent({
        ownerId: testUserId,
        name: "Layout Component" as ComponentName,
        description: "Layout description" as ComponentDescription,
        category: "layout" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      const formComponentResult = createComponent({
        ownerId: testUserId,
        name: "Form Component" as ComponentName,
        description: "Form description" as ComponentDescription,
        category: "form" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      if (layoutComponentResult.isOk() && formComponentResult.isOk()) {
        await context.componentRepository.save(
          layoutComponentResult.value.data,
        );
        await context.componentRepository.save(formComponentResult.value.data);

        const result = await listComponents(context, {
          userId: testUserId,
          filter: { category: "layout" },
        });

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.items.length).toBeGreaterThanOrEqual(1);
          expect(
            result.value.items.every((item) => item.category === "layout"),
          ).toBe(true);
        }
      }
    });

    it("フィルタリング（タグ）を適用してコンポーネント一覧を取得できる", async () => {
      const component1Result = createComponent({
        ownerId: testUserId,
        name: "Tagged Component 1" as ComponentName,
        description: "Description 1" as ComponentDescription,
        category: "content" as ComponentCategory,
        tags: ["react" as ComponentTag, "ui" as ComponentTag],
      });

      const component2Result = createComponent({
        ownerId: testUserId,
        name: "Tagged Component 2" as ComponentName,
        description: "Description 2" as ComponentDescription,
        category: "content" as ComponentCategory,
        tags: ["vue" as ComponentTag],
      });

      if (component1Result.isOk() && component2Result.isOk()) {
        await context.componentRepository.save(component1Result.value.data);
        await context.componentRepository.save(component2Result.value.data);

        const result = await listComponents(context, {
          userId: testUserId,
          filter: { tags: ["react" as ComponentTag] },
        });

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.items.length).toBeGreaterThanOrEqual(1);
          expect(
            result.value.items.every((item) =>
              item.tags.includes("react" as ComponentTag),
            ),
          ).toBe(true);
        }
      }
    });

    it("フィルタリング（ステータス）を適用してコンポーネント一覧を取得できる", async () => {
      const draftComponentResult = createComponent({
        ownerId: testUserId,
        name: "Draft Component" as ComponentName,
        description: "Draft description" as ComponentDescription,
        category: "navigation" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      const publicComponentResult = createComponent({
        ownerId: testUserId,
        name: "Public Component" as ComponentName,
        description: "Public description" as ComponentDescription,
        category: "navigation" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      if (draftComponentResult.isOk() && publicComponentResult.isOk()) {
        await context.componentRepository.save(draftComponentResult.value.data);
        let publicComponent = publicComponentResult.value.data;
        publicComponent = {
          ...publicComponent,
          status: "public",
          // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
          thumbnailUrl: "https://example.com/thumbnail.png" as any,
        };
        await context.componentRepository.save(publicComponent);

        const result = await listComponents(context, {
          userId: testUserId,
          filter: { status: "public" },
        });

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.items.length).toBeGreaterThanOrEqual(1);
          expect(
            result.value.items.every((item) => item.status === "public"),
          ).toBe(true);
        }
      }
    });

    it("検索クエリを適用してコンポーネント一覧を取得できる", async () => {
      const searchableComponentResult = createComponent({
        ownerId: testUserId,
        name: "Searchable Component" as ComponentName,
        description: "This is a searchable component" as ComponentDescription,
        category: "media" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      const otherComponentResult = createComponent({
        ownerId: testUserId,
        name: "Other Component" as ComponentName,
        description: "Different description" as ComponentDescription,
        category: "media" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      if (searchableComponentResult.isOk() && otherComponentResult.isOk()) {
        await context.componentRepository.save(
          searchableComponentResult.value.data,
        );
        await context.componentRepository.save(otherComponentResult.value.data);

        const result = await listComponents(context, {
          userId: testUserId,
          filter: { query: "Searchable" },
        });

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.items.length).toBeGreaterThanOrEqual(1);
        }
      }
    });

    it("ソート（作成日時）を適用してコンポーネント一覧を取得できる", async () => {
      const component1Result = createComponent({
        ownerId: testUserId,
        name: "Component A" as ComponentName,
        description: "Description A" as ComponentDescription,
        category: "other" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      const component2Result = createComponent({
        ownerId: testUserId,
        name: "Component B" as ComponentName,
        description: "Description B" as ComponentDescription,
        category: "other" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      if (component1Result.isOk() && component2Result.isOk()) {
        await context.componentRepository.save(component1Result.value.data);
        // Add a small delay to ensure different timestamps
        await new Promise((resolve) => setTimeout(resolve, 10));
        await context.componentRepository.save(component2Result.value.data);

        const result = await listComponents(context, {
          userId: testUserId,
          filter: { sortBy: "createdAt", sortOrder: "desc" },
        });

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.items.length).toBeGreaterThanOrEqual(2);
          // Verify descending order
          for (let i = 1; i < result.value.items.length; i++) {
            expect(
              result.value.items[i - 1].createdAt.getTime(),
            ).toBeGreaterThanOrEqual(result.value.items[i].createdAt.getTime());
          }
        }
      }
    });

    it("ソート（更新日時）を適用してコンポーネント一覧を取得できる", async () => {
      const component1Result = createComponent({
        ownerId: testUserId,
        name: "Component X" as ComponentName,
        description: "Description X" as ComponentDescription,
        category: "layout" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      if (component1Result.isOk()) {
        await context.componentRepository.save(component1Result.value.data);

        const result = await listComponents(context, {
          userId: testUserId,
          filter: { sortBy: "updatedAt", sortOrder: "asc" },
        });

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.items.length).toBeGreaterThanOrEqual(1);
          // Verify ascending order
          for (let i = 1; i < result.value.items.length; i++) {
            expect(
              result.value.items[i - 1].updatedAt.getTime(),
            ).toBeLessThanOrEqual(result.value.items[i].updatedAt.getTime());
          }
        }
      }
    });

    it("ソート（名前）を適用してコンポーネント一覧を取得できる", async () => {
      const componentAResult = createComponent({
        ownerId: testUserId,
        name: "Alpha Component" as ComponentName,
        description: "Description" as ComponentDescription,
        category: "content" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      const componentZResult = createComponent({
        ownerId: testUserId,
        name: "Zeta Component" as ComponentName,
        description: "Description" as ComponentDescription,
        category: "content" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      if (componentAResult.isOk() && componentZResult.isOk()) {
        await context.componentRepository.save(componentAResult.value.data);
        await context.componentRepository.save(componentZResult.value.data);

        const result = await listComponents(context, {
          userId: testUserId,
          filter: { sortBy: "name", sortOrder: "asc" },
        });

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.items.length).toBeGreaterThanOrEqual(2);
          // Verify ascending order by name
          for (let i = 1; i < result.value.items.length; i++) {
            expect(
              result.value.items[i - 1].name.localeCompare(
                result.value.items[i].name,
              ),
            ).toBeLessThanOrEqual(0);
          }
        }
      }
    });

    it("ページネーションを適用してコンポーネント一覧を取得できる", async () => {
      // Create multiple components
      for (let i = 0; i < 5; i++) {
        const componentResult = createComponent({
          ownerId: testUserId,
          name: `Component ${i}` as ComponentName,
          description: `Description ${i}` as ComponentDescription,
          category: "form" as ComponentCategory,
          tags: [] as ComponentTag[],
        });
        if (componentResult.isOk()) {
          await context.componentRepository.save(componentResult.value.data);
        }
      }

      const result = await listComponents(context, {
        userId: testUserId,
        pagination: { page: 1, limit: 2 },
      });

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.items.length).toBeLessThanOrEqual(2);
        expect(result.value.page).toBe(1);
        expect(result.value.limit).toBe(2);
        expect(result.value.total).toBeGreaterThanOrEqual(5);
      }
    });
  });
});
