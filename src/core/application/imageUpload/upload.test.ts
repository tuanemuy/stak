import { err } from "neverthrow";
import { beforeEach, describe, expect, it } from "vitest";
import type {
  UploadFile,
  UploadOptions,
} from "@/core/domain/imageUpload/valueObject";
import { ExternalServiceError } from "@/core/error/adapter";
import { ApplicationErrorCode } from "@/core/error/application";
import { createTestContext } from "../__test__/helpers";
import type { Context } from "../context";
import { upload } from "./upload";

describe("upload", () => {
  let context: Context;

  beforeEach(async () => {
    context = await createTestContext();
  });

  describe("正常系", () => {
    it("有効なファイルと設定でアップロードが成功する", async () => {
      const file: UploadFile = {
        buffer: Buffer.from("test image data"),
        mimetype: "image/png",
        size: 1024,
        originalName: "test.png",
      };

      const options: UploadOptions = {
        type: "avatar",
        maxSize: 5_242_880,
        allowedFormats: ["image/png", "image/jpeg", "image/webp"],
      };

      const result = await upload(context, { file, options });

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.imageUrl).toBeDefined();
        expect(typeof result.value.imageUrl).toBe("string");
        expect(result.value.imageUrl).toMatch(/^https:\/\//);
      }
    });

    it("アップロード成功時にImageUrlが返却される", async () => {
      const file: UploadFile = {
        buffer: Buffer.from("test image data"),
        mimetype: "image/jpeg",
        size: 2048,
        originalName: "photo.jpg",
      };

      const options: UploadOptions = {
        type: "thumbnail",
        maxSize: 5_242_880,
        allowedFormats: ["image/png", "image/jpeg", "image/webp"],
      };

      const result = await upload(context, { file, options });

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.imageUrl).toBeDefined();
        expect(result.value.imageUrl.startsWith("https://")).toBe(true);
      }
    });

    it("アバター画像がアップロードできる", async () => {
      const file: UploadFile = {
        buffer: Buffer.from("avatar image data"),
        mimetype: "image/webp",
        size: 512,
        originalName: "avatar.webp",
      };

      const options: UploadOptions = {
        type: "avatar",
        maxSize: 5_242_880,
        allowedFormats: ["image/png", "image/jpeg", "image/webp"],
      };

      const result = await upload(context, { file, options });

      expect(result.isOk()).toBe(true);
    });

    it("サムネイル画像がアップロードできる", async () => {
      const file: UploadFile = {
        buffer: Buffer.from("thumbnail image data"),
        mimetype: "image/png",
        size: 4096,
        originalName: "thumbnail.png",
      };

      const options: UploadOptions = {
        type: "thumbnail",
        maxSize: 5_242_880,
        allowedFormats: ["image/png", "image/jpeg", "image/webp"],
      };

      const result = await upload(context, { file, options });

      expect(result.isOk()).toBe(true);
    });

    it("ファビコン画像がアップロードできる", async () => {
      const file: UploadFile = {
        buffer: Buffer.from("favicon image data"),
        mimetype: "image/x-icon",
        size: 256,
        originalName: "favicon.ico",
      };

      const options: UploadOptions = {
        type: "favicon",
        maxSize: 524_288,
        allowedFormats: [
          "image/png",
          "image/jpeg",
          "image/webp",
          "image/x-icon",
          "image/vnd.microsoft.icon",
        ],
      };

      const result = await upload(context, { file, options });

      expect(result.isOk()).toBe(true);
    });
  });

  describe("異常系", () => {
    it("外部サービスでエラーが発生した場合はApplicationErrorが返る", async () => {
      // Mock the imageUploadService to return an error
      const mockError = new ExternalServiceError(
        "ImageUploadService",
        "Upload failed",
      );
      context.imageUploadService.upload = async () => err(mockError);

      const file: UploadFile = {
        buffer: Buffer.from("test image data"),
        mimetype: "image/png",
        size: 1024,
        originalName: "test.png",
      };

      const options: UploadOptions = {
        type: "avatar",
        maxSize: 5_242_880,
        allowedFormats: ["image/png", "image/jpeg", "image/webp"],
      };

      const result = await upload(context, { file, options });

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.UNEXPECTED,
        );
        expect(result.error.message).toBe("Failed to upload image");
      }
    });

    it("ネットワークエラーが発生した場合はエラーが返る", async () => {
      const networkError = new ExternalServiceError(
        "ImageUploadService",
        "Network error",
      );
      context.imageUploadService.upload = async () => err(networkError);

      const file: UploadFile = {
        buffer: Buffer.from("test image data"),
        mimetype: "image/png",
        size: 1024,
        originalName: "test.png",
      };

      const options: UploadOptions = {
        type: "avatar",
        maxSize: 5_242_880,
        allowedFormats: ["image/png", "image/jpeg", "image/webp"],
      };

      const result = await upload(context, { file, options });

      expect(result.isErr()).toBe(true);
    });

    it("ストレージ容量不足の場合はエラーが返る", async () => {
      const storageError = new ExternalServiceError(
        "ImageUploadService",
        "Storage quota exceeded",
      );
      context.imageUploadService.upload = async () => err(storageError);

      const file: UploadFile = {
        buffer: Buffer.from("test image data"),
        mimetype: "image/png",
        size: 1024,
        originalName: "test.png",
      };

      const options: UploadOptions = {
        type: "avatar",
        maxSize: 5_242_880,
        allowedFormats: ["image/png", "image/jpeg", "image/webp"],
      };

      const result = await upload(context, { file, options });

      expect(result.isErr()).toBe(true);
    });
  });

  describe("境界値", () => {
    it("最大サイズぎりぎりのファイルがアップロードできる", async () => {
      const file: UploadFile = {
        buffer: Buffer.alloc(5_242_880), // Exactly 5MB
        mimetype: "image/png",
        size: 5_242_880,
        originalName: "large.png",
      };

      const options: UploadOptions = {
        type: "avatar",
        maxSize: 5_242_880,
        allowedFormats: ["image/png", "image/jpeg", "image/webp"],
      };

      const result = await upload(context, { file, options });

      expect(result.isOk()).toBe(true);
    });

    it("ファビコンの最大サイズ(512KB)がアップロードできる", async () => {
      const file: UploadFile = {
        buffer: Buffer.alloc(524_288), // Exactly 512KB
        mimetype: "image/png",
        size: 524_288,
        originalName: "favicon.png",
      };

      const options: UploadOptions = {
        type: "favicon",
        maxSize: 524_288,
        allowedFormats: [
          "image/png",
          "image/jpeg",
          "image/webp",
          "image/x-icon",
          "image/vnd.microsoft.icon",
        ],
      };

      const result = await upload(context, { file, options });

      expect(result.isOk()).toBe(true);
    });

    it("最小サイズ(1バイト)のファイルがアップロードできる", async () => {
      const file: UploadFile = {
        buffer: Buffer.alloc(1),
        mimetype: "image/png",
        size: 1,
        originalName: "tiny.png",
      };

      const options: UploadOptions = {
        type: "avatar",
        maxSize: 5_242_880,
        allowedFormats: ["image/png", "image/jpeg", "image/webp"],
      };

      const result = await upload(context, { file, options });

      expect(result.isOk()).toBe(true);
    });

    it("空のファイル名でもアップロードできる", async () => {
      const file: UploadFile = {
        buffer: Buffer.from("test image data"),
        mimetype: "image/png",
        size: 1024,
        originalName: "",
      };

      const options: UploadOptions = {
        type: "avatar",
        maxSize: 5_242_880,
        allowedFormats: ["image/png", "image/jpeg", "image/webp"],
      };

      const result = await upload(context, { file, options });

      expect(result.isOk()).toBe(true);
    });

    it("非常に長いファイル名でもアップロードできる", async () => {
      const file: UploadFile = {
        buffer: Buffer.from("test image data"),
        mimetype: "image/png",
        size: 1024,
        originalName: `${"a".repeat(255)}.png`,
      };

      const options: UploadOptions = {
        type: "avatar",
        maxSize: 5_242_880,
        allowedFormats: ["image/png", "image/jpeg", "image/webp"],
      };

      const result = await upload(context, { file, options });

      expect(result.isOk()).toBe(true);
    });
  });
});
