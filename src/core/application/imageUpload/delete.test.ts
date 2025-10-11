import { err } from "neverthrow";
import { beforeEach, describe, expect, it } from "vitest";
import type { ImageUrl } from "@/core/domain/imageUpload/valueObject";
import { ExternalServiceError } from "@/core/error/adapter";
import { ApplicationErrorCode } from "@/core/error/application";
import { createTestContext } from "../__test__/helpers";
import type { Context } from "../context";
import { deleteImage } from "./delete";

describe("deleteImage", () => {
  let context: Context;

  beforeEach(async () => {
    context = await createTestContext();
  });

  describe("正常系", () => {
    it("有効なImageUrlで画像が削除できる", async () => {
      const imageUrl = "https://example.com/images/test.png" as ImageUrl;

      const result = await deleteImage(context, { imageUrl });

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.success).toBe(true);
      }
    });

    it("削除成功時にsuccessフラグが返却される", async () => {
      const imageUrl = "https://example.com/images/photo.jpg" as ImageUrl;

      const result = await deleteImage(context, { imageUrl });

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.success).toBe(true);
        expect(typeof result.value.success).toBe("boolean");
      }
    });

    it("アバター画像が削除できる", async () => {
      const imageUrl = "https://example.com/avatars/user123.png" as ImageUrl;

      const result = await deleteImage(context, { imageUrl });

      expect(result.isOk()).toBe(true);
    });

    it("サムネイル画像が削除できる", async () => {
      const imageUrl =
        "https://example.com/thumbnails/project456.jpg" as ImageUrl;

      const result = await deleteImage(context, { imageUrl });

      expect(result.isOk()).toBe(true);
    });

    it("ファビコンが削除できる", async () => {
      const imageUrl = "https://example.com/favicons/site789.ico" as ImageUrl;

      const result = await deleteImage(context, { imageUrl });

      expect(result.isOk()).toBe(true);
    });
  });

  describe("異常系", () => {
    it("外部サービスでエラーが発生した場合はApplicationErrorが返る", async () => {
      const mockError = new ExternalServiceError(
        "ImageUploadService",
        "Delete failed",
      );
      context.imageUploadService.delete = async () => err(mockError);

      const imageUrl = "https://example.com/images/test.png" as ImageUrl;

      const result = await deleteImage(context, { imageUrl });

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.UNEXPECTED,
        );
        expect(result.error.message).toBe("Failed to delete image");
      }
    });

    it("存在しない画像URLで削除しようとした場合はエラーが返る", async () => {
      const notFoundError = new ExternalServiceError(
        "ImageUploadService",
        "Image not found",
      );
      context.imageUploadService.delete = async () => err(notFoundError);

      const imageUrl = "https://example.com/images/nonexistent.png" as ImageUrl;

      const result = await deleteImage(context, { imageUrl });

      expect(result.isErr()).toBe(true);
    });

    it("ネットワークエラーが発生した場合はエラーが返る", async () => {
      const networkError = new ExternalServiceError(
        "ImageUploadService",
        "Network error",
      );
      context.imageUploadService.delete = async () => err(networkError);

      const imageUrl = "https://example.com/images/test.png" as ImageUrl;

      const result = await deleteImage(context, { imageUrl });

      expect(result.isErr()).toBe(true);
    });

    it("権限エラーが発生した場合はエラーが返る", async () => {
      const permissionError = new ExternalServiceError(
        "ImageUploadService",
        "Permission denied",
      );
      context.imageUploadService.delete = async () => err(permissionError);

      const imageUrl = "https://example.com/images/test.png" as ImageUrl;

      const result = await deleteImage(context, { imageUrl });

      expect(result.isErr()).toBe(true);
    });

    it("外部サービスが利用不可の場合はエラーが返る", async () => {
      const serviceError = new ExternalServiceError(
        "ImageUploadService",
        "Service unavailable",
      );
      context.imageUploadService.delete = async () => err(serviceError);

      const imageUrl = "https://example.com/images/test.png" as ImageUrl;

      const result = await deleteImage(context, { imageUrl });

      expect(result.isErr()).toBe(true);
    });
  });

  describe("境界値", () => {
    it("最短のImageUrl(https://a.b/c)で削除できる", async () => {
      const imageUrl = "https://a.b/c" as ImageUrl;

      const result = await deleteImage(context, { imageUrl });

      expect(result.isOk()).toBe(true);
    });

    it("非常に長いImageUrlで削除できる", async () => {
      const longPath = `${"a/".repeat(100)}image.png`;
      const imageUrl = `https://example.com/${longPath}` as ImageUrl;

      const result = await deleteImage(context, { imageUrl });

      expect(result.isOk()).toBe(true);
    });

    it("特殊文字を含むImageUrlで削除できる", async () => {
      const imageUrl =
        "https://example.com/images/%E6%97%A5%E6%9C%AC%E8%AA%9E.png" as ImageUrl;

      const result = await deleteImage(context, { imageUrl });

      expect(result.isOk()).toBe(true);
    });

    it("クエリパラメータを含むImageUrlで削除できる", async () => {
      const imageUrl =
        "https://example.com/images/test.png?version=1&token=abc" as ImageUrl;

      const result = await deleteImage(context, { imageUrl });

      expect(result.isOk()).toBe(true);
    });

    it("フラグメント識別子を含むImageUrlで削除できる", async () => {
      const imageUrl =
        "https://example.com/images/test.png#section" as ImageUrl;

      const result = await deleteImage(context, { imageUrl });

      expect(result.isOk()).toBe(true);
    });
  });
});
