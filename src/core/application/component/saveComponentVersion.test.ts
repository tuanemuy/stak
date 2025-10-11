import { beforeEach, describe, expect, it } from "vitest";
import { createComponent } from "@/core/domain/component/entity";
import type {
  ComponentCategory,
  ComponentDescription,
  ComponentId,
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
import { ApplicationErrorCode } from "@/core/error/application";
import { createTestContext } from "../__test__/helpers";
import type { Context } from "../context";
import { saveComponentVersion } from "./saveComponentVersion";

describe("saveComponentVersion", () => {
  let context: Context;
  let testUser1Id: UserId;
  let testUser2Id: UserId;

  beforeEach(async () => {
    context = await createTestContext();

    // Create test users
    const user1Result = createUser({
      email: "user1@example.com" as Email,
      passwordHash: "hashedPassword123" as PasswordHash,
      name: "Test User 1" as UserName,
    });
    if (user1Result.isOk()) {
      const saveResult = await context.userRepository.save(
        user1Result.value.data,
      );
      if (saveResult.isOk()) {
        testUser1Id = saveResult.value.id;
      }
    }

    const user2Result = createUser({
      email: "user2@example.com" as Email,
      passwordHash: "hashedPassword123" as PasswordHash,
      name: "Test User 2" as UserName,
    });
    if (user2Result.isOk()) {
      const saveResult = await context.userRepository.save(
        user2Result.value.data,
      );
      if (saveResult.isOk()) {
        testUser2Id = saveResult.value.id;
      }
    }
  });

  describe("正常系", () => {
    it("所有者がコンポーネントの現在の状態をバージョンとして保存できる", async () => {
      const componentResult = createComponent({
        ownerId: testUser1Id,
        name: "Test Component" as ComponentName,
        description: "Test description" as ComponentDescription,
        category: "layout" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      expect(componentResult.isOk()).toBe(true);
      if (componentResult.isOk()) {
        let component = componentResult.value.data;
        component = { ...component, content: { data: "test content" } };
        await context.componentRepository.save(component);
        const componentId = component.id;

        const result = await saveComponentVersion(context, {
          componentId,
          userId: testUser1Id,
        });

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.componentId).toBe(componentId);
          expect(result.value.content).toEqual({ data: "test content" });
        }
      }
    });

    it("保存成功時にsaveTypeがmanualに設定される", async () => {
      const componentResult = createComponent({
        ownerId: testUser1Id,
        name: "Test Component" as ComponentName,
        description: "Test description" as ComponentDescription,
        category: "content" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      expect(componentResult.isOk()).toBe(true);
      if (componentResult.isOk()) {
        await context.componentRepository.save(componentResult.value.data);
        const componentId = componentResult.value.data.id;

        const result = await saveComponentVersion(context, {
          componentId,
          userId: testUser1Id,
        });

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.metadata.saveType).toBe("manual");
        }
      }
    });

    it("保存成功時にバージョン番号が自動インクリメントされる", async () => {
      const componentResult = createComponent({
        ownerId: testUser1Id,
        name: "Test Component" as ComponentName,
        description: "Test description" as ComponentDescription,
        category: "navigation" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      expect(componentResult.isOk()).toBe(true);
      if (componentResult.isOk()) {
        await context.componentRepository.save(componentResult.value.data);
        const componentId = componentResult.value.data.id;

        // Get latest version number before saving
        const latestVersionResult =
          await context.componentVersionRepository.getLatestVersionNumber(
            componentId,
          );
        expect(latestVersionResult.isOk()).toBe(true);
        let latestVersion = 0;
        if (latestVersionResult.isOk()) {
          latestVersion = latestVersionResult.value;
        }

        const result = await saveComponentVersion(context, {
          componentId,
          userId: testUser1Id,
        });

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.versionNumber).toBe(latestVersion + 1);
        }
      }
    });

    it("説明を指定してバージョンを保存できる", async () => {
      const componentResult = createComponent({
        ownerId: testUser1Id,
        name: "Test Component" as ComponentName,
        description: "Test description" as ComponentDescription,
        category: "form" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      expect(componentResult.isOk()).toBe(true);
      if (componentResult.isOk()) {
        await context.componentRepository.save(componentResult.value.data);
        const componentId = componentResult.value.data.id;

        const result = await saveComponentVersion(context, {
          componentId,
          userId: testUser1Id,
          description: "Custom version description",
        });

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.metadata.description).toBe(
            "Custom version description",
          );
        }
      }
    });
  });

  describe("異常系", () => {
    it("所有者以外が保存するとAccessDeniedErrorが返る", async () => {
      const componentResult = createComponent({
        ownerId: testUser1Id,
        name: "Test Component" as ComponentName,
        description: "Test description" as ComponentDescription,
        category: "media" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      expect(componentResult.isOk()).toBe(true);
      if (componentResult.isOk()) {
        await context.componentRepository.save(componentResult.value.data);
        const componentId = componentResult.value.data.id;

        const result = await saveComponentVersion(context, {
          componentId,
          userId: testUser2Id,
        });

        expect(result.isErr()).toBe(true);
        if (result.isErr()) {
          expect("code" in result.error && result.error.code).toBe(
            ApplicationErrorCode.PERMISSION_DENIED,
          );
        }
      }
    });

    it("存在しないComponentIdで保存するとComponentNotFoundErrorが返る", async () => {
      const fakeComponentId =
        "00000000-0000-0000-0000-000000000000" as ComponentId;

      const result = await saveComponentVersion(context, {
        componentId: fakeComponentId,
        userId: testUser1Id,
      });

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.NOT_FOUND,
        );
      }
    });
  });
});
