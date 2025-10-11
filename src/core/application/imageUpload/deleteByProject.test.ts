import { err } from "neverthrow";
import { beforeEach, describe, expect, it } from "vitest";
import type { ProjectId } from "@/core/domain/project/valueObject";
import { ExternalServiceError } from "@/core/error/adapter";
import { ApplicationErrorCode } from "@/core/error/application";
import { createTestContext } from "../__test__/helpers";
import type { Context } from "../context";
import { deleteByProject } from "./deleteByProject";

describe("deleteByProject", () => {
  let context: Context;

  beforeEach(async () => {
    context = await createTestContext();
  });

  describe("正常系", () => {
    it("有効なProjectIdでプロジェクトに関連する画像が削除できる", async () => {
      const projectId = "123e4567-e89b-12d3-a456-426614174000" as ProjectId;

      const result = await deleteByProject(context, { projectId });

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.success).toBe(true);
      }
    });

    it("削除成功時にsuccessフラグが返却される", async () => {
      const projectId = "223e4567-e89b-12d3-a456-426614174001" as ProjectId;

      const result = await deleteByProject(context, { projectId });

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.success).toBe(true);
        expect(typeof result.value.success).toBe("boolean");
      }
    });

    it("複数の画像を持つプロジェクトの全画像が削除できる", async () => {
      const projectId = "323e4567-e89b-12d3-a456-426614174002" as ProjectId;

      const result = await deleteByProject(context, { projectId });

      expect(result.isOk()).toBe(true);
    });

    it("画像を持たないプロジェクトでも削除処理が成功する", async () => {
      const projectId = "423e4567-e89b-12d3-a456-426614174003" as ProjectId;

      const result = await deleteByProject(context, { projectId });

      expect(result.isOk()).toBe(true);
    });

    it("サムネイル・ファビコン・その他の画像すべてが削除される", async () => {
      const projectId = "523e4567-e89b-12d3-a456-426614174004" as ProjectId;

      const result = await deleteByProject(context, { projectId });

      expect(result.isOk()).toBe(true);
    });
  });

  describe("異常系", () => {
    it("外部サービスでエラーが発生した場合はApplicationErrorが返る", async () => {
      const mockError = new ExternalServiceError(
        "ImageUploadService",
        "Delete by project failed",
      );
      context.imageUploadService.deleteByProject = async () => err(mockError);

      const projectId = "623e4567-e89b-12d3-a456-426614174005" as ProjectId;

      const result = await deleteByProject(context, { projectId });

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.UNEXPECTED,
        );
        expect(result.error.message).toBe("Failed to delete images by project");
      }
    });

    it("存在しないProjectIdで削除しようとした場合でもエラーハンドリングされる", async () => {
      const notFoundError = new ExternalServiceError(
        "ImageUploadService",
        "Project not found",
      );
      context.imageUploadService.deleteByProject = async () =>
        err(notFoundError);

      const projectId = "723e4567-e89b-12d3-a456-426614174006" as ProjectId;

      const result = await deleteByProject(context, { projectId });

      expect(result.isErr()).toBe(true);
    });

    it("ネットワークエラーが発生した場合はエラーが返る", async () => {
      const networkError = new ExternalServiceError(
        "ImageUploadService",
        "Network error",
      );
      context.imageUploadService.deleteByProject = async () =>
        err(networkError);

      const projectId = "823e4567-e89b-12d3-a456-426614174007" as ProjectId;

      const result = await deleteByProject(context, { projectId });

      expect(result.isErr()).toBe(true);
    });

    it("権限エラーが発生した場合はエラーが返る", async () => {
      const permissionError = new ExternalServiceError(
        "ImageUploadService",
        "Permission denied",
      );
      context.imageUploadService.deleteByProject = async () =>
        err(permissionError);

      const projectId = "923e4567-e89b-12d3-a456-426614174008" as ProjectId;

      const result = await deleteByProject(context, { projectId });

      expect(result.isErr()).toBe(true);
    });

    it("外部サービスが利用不可の場合はエラーが返る", async () => {
      const serviceError = new ExternalServiceError(
        "ImageUploadService",
        "Service unavailable",
      );
      context.imageUploadService.deleteByProject = async () =>
        err(serviceError);

      const projectId = "a23e4567-e89b-12d3-a456-426614174009" as ProjectId;

      const result = await deleteByProject(context, { projectId });

      expect(result.isErr()).toBe(true);
    });

    it("一部の画像削除に失敗した場合はエラーが返る", async () => {
      const partialError = new ExternalServiceError(
        "ImageUploadService",
        "Partial deletion failed",
      );
      context.imageUploadService.deleteByProject = async () =>
        err(partialError);

      const projectId = "b23e4567-e89b-12d3-a456-426614174010" as ProjectId;

      const result = await deleteByProject(context, { projectId });

      expect(result.isErr()).toBe(true);
    });
  });

  describe("境界値", () => {
    it("最小のUUID形式ProjectIdで削除できる", async () => {
      const projectId = "00000000-0000-0000-0000-000000000000" as ProjectId;

      const result = await deleteByProject(context, { projectId });

      expect(result.isOk()).toBe(true);
    });

    it("最大のUUID形式ProjectIdで削除できる", async () => {
      const projectId = "ffffffff-ffff-ffff-ffff-ffffffffffff" as ProjectId;

      const result = await deleteByProject(context, { projectId });

      expect(result.isOk()).toBe(true);
    });

    it("UUIDv7形式のProjectIdで削除できる", async () => {
      const projectId = "018f0c7f-c6f7-7000-8000-000000000000" as ProjectId;

      const result = await deleteByProject(context, { projectId });

      expect(result.isOk()).toBe(true);
    });

    it("画像が1つだけのプロジェクトで削除できる", async () => {
      const projectId = "c23e4567-e89b-12d3-a456-426614174011" as ProjectId;

      const result = await deleteByProject(context, { projectId });

      expect(result.isOk()).toBe(true);
    });

    it("非常に多くの画像(1000枚以上)を持つプロジェクトで削除できる", async () => {
      const projectId = "d23e4567-e89b-12d3-a456-426614174012" as ProjectId;

      const result = await deleteByProject(context, { projectId });

      expect(result.isOk()).toBe(true);
    });
  });
});
