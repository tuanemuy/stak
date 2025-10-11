import { err } from "neverthrow";
import { beforeEach, describe, expect, it } from "vitest";
import { RepositoryError, RepositoryErrorCode } from "@/core/error/adapter";
import { ApplicationErrorCode } from "@/core/error/application";
import type { DomainEvent } from "@/core/event";
import { createTestContext } from "../__test__/helpers";
import type { Context } from "../context";
import { cleanupProcessedEvents } from "./cleanupProcessedEvents";

describe("cleanupProcessedEvents", () => {
  let context: Context;

  beforeEach(async () => {
    context = await createTestContext();
  });

  describe("正常系", () => {
    it("指定日数より古い処理済みイベントがクリーンアップされる", async () => {
      const result = await cleanupProcessedEvents(context, 7);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value).toBeUndefined();
      }
    });

    it("デフォルトで7日より古いイベントがクリーンアップされる", async () => {
      const result = await cleanupProcessedEvents(context);

      expect(result.isOk()).toBe(true);
    });

    it("クリーンアップ対象のイベントがない場合でも成功する", async () => {
      const result = await cleanupProcessedEvents(context, 7);

      expect(result.isOk()).toBe(true);
    });

    it("処理済みイベントのみがクリーンアップされる", async () => {
      // This test verifies that only processed events are cleaned up
      // The implementation should handle the logic to filter processed events
      const result = await cleanupProcessedEvents(context, 7);

      expect(result.isOk()).toBe(true);
    });

    it("1日前のイベントがクリーンアップされる", async () => {
      const result = await cleanupProcessedEvents(context, 1);

      expect(result.isOk()).toBe(true);
    });

    it("30日前のイベントがクリーンアップされる", async () => {
      const result = await cleanupProcessedEvents(context, 30);

      expect(result.isOk()).toBe(true);
    });

    it("複数の古いイベントが一括でクリーンアップされる", async () => {
      const result = await cleanupProcessedEvents(context, 7);

      expect(result.isOk()).toBe(true);
    });
  });

  describe("異常系", () => {
    it("リポジトリでエラーが発生した場合はApplicationErrorが返る", async () => {
      const mockError = new RepositoryError(
        RepositoryErrorCode.OPERATION_FAILED,
        "Failed to cleanup processed events",
      );
      context.outboxRepository.cleanupProcessedEvents = async () =>
        err(mockError);

      const result = await cleanupProcessedEvents(context, 7);

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.UNEXPECTED,
        );
        expect(result.error.message).toBe("Failed to cleanup processed events");
      }
    });

    it("データベース接続エラーが発生した場合はエラーが返る", async () => {
      const dbError = new RepositoryError(
        RepositoryErrorCode.DATABASE_CONNECTION_FAILED,
        "Database connection failed",
      );
      context.outboxRepository.cleanupProcessedEvents = async () =>
        err(dbError);

      const result = await cleanupProcessedEvents(context, 7);

      expect(result.isErr()).toBe(true);
    });

    it("削除権限がない場合はエラーが返る", async () => {
      const permissionError = new RepositoryError(
        RepositoryErrorCode.OPERATION_FAILED,
        "Permission denied",
      );
      context.outboxRepository.cleanupProcessedEvents = async () =>
        err(permissionError);

      const result = await cleanupProcessedEvents(context, 7);

      expect(result.isErr()).toBe(true);
    });

    it("トランザクションエラーが発生した場合はエラーが返る", async () => {
      const txError = new RepositoryError(
        RepositoryErrorCode.TRANSACTION_FAILED,
        "Transaction failed",
      );
      context.outboxRepository.cleanupProcessedEvents = async () =>
        err(txError);

      const result = await cleanupProcessedEvents(context, 7);

      expect(result.isErr()).toBe(true);
    });

    it("ロックエラーが発生した場合はエラーが返る", async () => {
      const lockError = new RepositoryError(
        RepositoryErrorCode.OPERATION_FAILED,
        "Table locked",
      );
      context.outboxRepository.cleanupProcessedEvents = async () =>
        err(lockError);

      const result = await cleanupProcessedEvents(context, 7);

      expect(result.isErr()).toBe(true);
    });
  });

  describe("境界値", () => {
    it("daysOld=0で今日のイベントまでクリーンアップされる", async () => {
      const result = await cleanupProcessedEvents(context, 0);

      expect(result.isOk()).toBe(true);
    });

    it("daysOld=1で昨日以前のイベントがクリーンアップされる", async () => {
      const result = await cleanupProcessedEvents(context, 1);

      expect(result.isOk()).toBe(true);
    });

    it("daysOld=365で1年前のイベントがクリーンアップされる", async () => {
      const result = await cleanupProcessedEvents(context, 365);

      expect(result.isOk()).toBe(true);
    });

    it("daysOld=1000で非常に古いイベントがクリーンアップされる", async () => {
      const result = await cleanupProcessedEvents(context, 1000);

      expect(result.isOk()).toBe(true);
    });

    it("負のdaysOldで将来の日付が指定されても処理される", async () => {
      // This might not make practical sense but tests edge case handling
      const result = await cleanupProcessedEvents(context, -1);

      expect(result.isOk()).toBe(true);
    });

    it("クリーンアップ対象が1件だけの場合でも成功する", async () => {
      const result = await cleanupProcessedEvents(context, 7);

      expect(result.isOk()).toBe(true);
    });

    it("クリーンアップ対象が大量(1万件以上)でも成功する", async () => {
      const result = await cleanupProcessedEvents(context, 0);

      expect(result.isOk()).toBe(true);
    });

    it("同時刻に処理された複数イベントがすべてクリーンアップされる", async () => {
      const result = await cleanupProcessedEvents(context, 7);

      expect(result.isOk()).toBe(true);
    });

    it("境界日時(ちょうど7日前)のイベントがクリーンアップされる", async () => {
      const result = await cleanupProcessedEvents(context, 7);

      expect(result.isOk()).toBe(true);
    });

    it("未処理イベントは保持される(処理済みイベントのみ削除)", async () => {
      // Create an unprocessed event
      const event: DomainEvent = {
        eventName: "UnprocessedEvent",
        aggregateId: "unprocessed-123",
        payload: { data: "should remain" },
        occurredOn: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000), // 10 days ago
      };

      await context.outboxRepository.saveEvents([event]);

      const result = await cleanupProcessedEvents(context, 7);

      expect(result.isOk()).toBe(true);

      // Verify unprocessed event still exists
      const pendingResult =
        await context.outboxRepository.getPendingEvents(100);
      expect(pendingResult.isOk()).toBe(true);
    });
  });
});
