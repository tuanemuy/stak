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
import { searchPublicComponents } from "./searchPublicComponents";

describe("searchPublicComponents", () => {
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
    it("公開コンポーネント一覧を取得できる", async () => {
      const component1Result = createComponent({
        ownerId: testUserId,
        name: "Public Component 1" as ComponentName,
        description: "Public description 1" as ComponentDescription,
        category: "layout" as ComponentCategory,
        tags: ["public" as ComponentTag],
      });

      const component2Result = createComponent({
        ownerId: testUserId,
        name: "Public Component 2" as ComponentName,
        description: "Public description 2" as ComponentDescription,
        category: "content" as ComponentCategory,
        tags: ["public" as ComponentTag],
      });

      if (component1Result.isOk() && component2Result.isOk()) {
        let component1 = component1Result.value.data;
        let component2 = component2Result.value.data;
        component1 = {
          ...component1,
          status: "public",
          // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
          thumbnailUrl: "https://example.com/thumbnail1.png" as any,
        };
        component2 = {
          ...component2,
          status: "public",
          // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
          thumbnailUrl: "https://example.com/thumbnail2.png" as any,
        };
        await context.componentRepository.save(component1);
        await context.componentRepository.save(component2);

        const result = await searchPublicComponents(context, {});

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.items.length).toBeGreaterThanOrEqual(2);
          expect(
            result.value.items.every((item) => item.status === "public"),
          ).toBe(true);
        }
      }
    });

    it("フィルタリング（カテゴリ）を適用して公開コンポーネント一覧を取得できる", async () => {
      const layoutComponentResult = createComponent({
        ownerId: testUserId,
        name: "Public Layout Component" as ComponentName,
        description: "Layout description" as ComponentDescription,
        category: "layout" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      const formComponentResult = createComponent({
        ownerId: testUserId,
        name: "Public Form Component" as ComponentName,
        description: "Form description" as ComponentDescription,
        category: "form" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      if (layoutComponentResult.isOk() && formComponentResult.isOk()) {
        let layoutComponent = layoutComponentResult.value.data;
        let formComponent = formComponentResult.value.data;
        layoutComponent = {
          ...layoutComponent,
          status: "public",
          // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
          thumbnailUrl: "https://example.com/layout.png" as any,
        };
        formComponent = {
          ...formComponent,
          status: "public",
          // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
          thumbnailUrl: "https://example.com/form.png" as any,
        };
        await context.componentRepository.save(layoutComponent);
        await context.componentRepository.save(formComponent);

        const result = await searchPublicComponents(context, {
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

    it("フィルタリング（タグ）を適用して公開コンポーネント一覧を取得できる", async () => {
      const component1Result = createComponent({
        ownerId: testUserId,
        name: "Tagged Public Component 1" as ComponentName,
        description: "Description 1" as ComponentDescription,
        category: "navigation" as ComponentCategory,
        tags: ["react" as ComponentTag, "ui" as ComponentTag],
      });

      const component2Result = createComponent({
        ownerId: testUserId,
        name: "Tagged Public Component 2" as ComponentName,
        description: "Description 2" as ComponentDescription,
        category: "navigation" as ComponentCategory,
        tags: ["vue" as ComponentTag],
      });

      if (component1Result.isOk() && component2Result.isOk()) {
        let component1 = component1Result.value.data;
        let component2 = component2Result.value.data;
        component1 = {
          ...component1,
          status: "public",
          // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
          thumbnailUrl: "https://example.com/component1.png" as any,
        };
        component2 = {
          ...component2,
          status: "public",
          // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
          thumbnailUrl: "https://example.com/component2.png" as any,
        };
        await context.componentRepository.save(component1);
        await context.componentRepository.save(component2);

        const result = await searchPublicComponents(context, {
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

    it("検索クエリを適用して公開コンポーネント一覧を取得できる", async () => {
      const searchableComponentResult = createComponent({
        ownerId: testUserId,
        name: "Searchable Public Component" as ComponentName,
        description:
          "This is a searchable public component" as ComponentDescription,
        category: "media" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      const otherComponentResult = createComponent({
        ownerId: testUserId,
        name: "Other Public Component" as ComponentName,
        description: "Different description" as ComponentDescription,
        category: "media" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      if (searchableComponentResult.isOk() && otherComponentResult.isOk()) {
        let searchableComponent = searchableComponentResult.value.data;
        let otherComponent = otherComponentResult.value.data;
        searchableComponent = {
          ...searchableComponent,
          status: "public",
          // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
          thumbnailUrl: "https://example.com/searchable.png" as any,
        };
        otherComponent = {
          ...otherComponent,
          status: "public",
          // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
          thumbnailUrl: "https://example.com/other.png" as any,
        };
        await context.componentRepository.save(searchableComponent);
        await context.componentRepository.save(otherComponent);

        const result = await searchPublicComponents(context, {
          filter: { query: "Searchable" },
        });

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.items.length).toBeGreaterThanOrEqual(1);
        }
      }
    });

    it("ソート（作成日時）を適用して公開コンポーネント一覧を取得できる", async () => {
      const component1Result = createComponent({
        ownerId: testUserId,
        name: "Public Component A" as ComponentName,
        description: "Description A" as ComponentDescription,
        category: "other" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      const component2Result = createComponent({
        ownerId: testUserId,
        name: "Public Component B" as ComponentName,
        description: "Description B" as ComponentDescription,
        category: "other" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      if (component1Result.isOk() && component2Result.isOk()) {
        let component1 = component1Result.value.data;
        let component2 = component2Result.value.data;
        component1 = {
          ...component1,
          status: "public",
          // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
          thumbnailUrl: "https://example.com/a.png" as any,
        };
        component2 = {
          ...component2,
          status: "public",
          // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
          thumbnailUrl: "https://example.com/b.png" as any,
        };
        await context.componentRepository.save(component1);
        await new Promise((resolve) => setTimeout(resolve, 10));
        await context.componentRepository.save(component2);

        const result = await searchPublicComponents(context, {
          filter: { sortBy: "createdAt", sortOrder: "desc" },
        });

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.items.length).toBeGreaterThanOrEqual(2);
          for (let i = 1; i < result.value.items.length; i++) {
            expect(
              result.value.items[i - 1].createdAt.getTime(),
            ).toBeGreaterThanOrEqual(result.value.items[i].createdAt.getTime());
          }
        }
      }
    });

    it("ソート（更新日時）を適用して公開コンポーネント一覧を取得できる", async () => {
      const componentResult = createComponent({
        ownerId: testUserId,
        name: "Public Component X" as ComponentName,
        description: "Description X" as ComponentDescription,
        category: "layout" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      if (componentResult.isOk()) {
        let component = componentResult.value.data;
        component = {
          ...component,
          status: "public",
          // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
          thumbnailUrl: "https://example.com/x.png" as any,
        };
        await context.componentRepository.save(component);

        const result = await searchPublicComponents(context, {
          filter: { sortBy: "updatedAt", sortOrder: "asc" },
        });

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.items.length).toBeGreaterThanOrEqual(1);
          for (let i = 1; i < result.value.items.length; i++) {
            expect(
              result.value.items[i - 1].updatedAt.getTime(),
            ).toBeLessThanOrEqual(result.value.items[i].updatedAt.getTime());
          }
        }
      }
    });

    it("ソート（名前）を適用して公開コンポーネント一覧を取得できる", async () => {
      const componentAResult = createComponent({
        ownerId: testUserId,
        name: "Alpha Public Component" as ComponentName,
        description: "Description" as ComponentDescription,
        category: "content" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      const componentZResult = createComponent({
        ownerId: testUserId,
        name: "Zeta Public Component" as ComponentName,
        description: "Description" as ComponentDescription,
        category: "content" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      if (componentAResult.isOk() && componentZResult.isOk()) {
        let componentA = componentAResult.value.data;
        let componentZ = componentZResult.value.data;
        componentA = {
          ...componentA,
          status: "public",
          // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
          thumbnailUrl: "https://example.com/alpha.png" as any,
        };
        componentZ = {
          ...componentZ,
          status: "public",
          // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
          thumbnailUrl: "https://example.com/zeta.png" as any,
        };
        await context.componentRepository.save(componentA);
        await context.componentRepository.save(componentZ);

        const result = await searchPublicComponents(context, {
          filter: { sortBy: "name", sortOrder: "asc" },
        });

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.items.length).toBeGreaterThanOrEqual(2);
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

    it("ページネーションを適用して公開コンポーネント一覧を取得できる", async () => {
      for (let i = 0; i < 5; i++) {
        const componentResult = createComponent({
          ownerId: testUserId,
          name: `Public Component ${i}` as ComponentName,
          description: `Description ${i}` as ComponentDescription,
          category: "form" as ComponentCategory,
          tags: [] as ComponentTag[],
        });
        if (componentResult.isOk()) {
          let component = componentResult.value.data;
          component = {
            ...component,
            status: "public",
            // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
            thumbnailUrl: `https://example.com/component${i}.png` as any,
          };
          await context.componentRepository.save(component);
        }
      }

      const result = await searchPublicComponents(context, {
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

    it("draftステータスのコンポーネントは取得結果に含まれない", async () => {
      const draftComponentResult = createComponent({
        ownerId: testUserId,
        name: "Draft Component" as ComponentName,
        description: "Draft description" as ComponentDescription,
        category: "layout" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      const publicComponentResult = createComponent({
        ownerId: testUserId,
        name: "Public Component" as ComponentName,
        description: "Public description" as ComponentDescription,
        category: "layout" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      if (draftComponentResult.isOk() && publicComponentResult.isOk()) {
        await context.componentRepository.save(draftComponentResult.value.data);
        let publicComponent = publicComponentResult.value.data;
        publicComponent = {
          ...publicComponent,
          status: "public",
          // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
          thumbnailUrl: "https://example.com/public.png" as any,
        };
        await context.componentRepository.save(publicComponent);

        const result = await searchPublicComponents(context, {});

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(
            result.value.items.every((item) => item.status !== "draft"),
          ).toBe(true);
        }
      }
    });

    it("archivedステータスのコンポーネントは取得結果に含まれない", async () => {
      const archivedComponentResult = createComponent({
        ownerId: testUserId,
        name: "Archived Component" as ComponentName,
        description: "Archived description" as ComponentDescription,
        category: "content" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      const publicComponentResult = createComponent({
        ownerId: testUserId,
        name: "Public Component" as ComponentName,
        description: "Public description" as ComponentDescription,
        category: "content" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      if (archivedComponentResult.isOk() && publicComponentResult.isOk()) {
        let archivedComponent = archivedComponentResult.value.data;
        archivedComponent = { ...archivedComponent, status: "archived" };
        await context.componentRepository.save(archivedComponent);

        let publicComponent = publicComponentResult.value.data;
        publicComponent = {
          ...publicComponent,
          status: "public",
          // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
          thumbnailUrl: "https://example.com/public.png" as any,
        };
        await context.componentRepository.save(publicComponent);

        const result = await searchPublicComponents(context, {});

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(
            result.value.items.every((item) => item.status !== "archived"),
          ).toBe(true);
        }
      }
    });
  });
});
