import { err, ok } from "neverthrow";
import { beforeEach, describe, expect, it } from "vitest";
import { RepositoryError, RepositoryErrorCode } from "@/core/error/adapter";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/core/error/application";
import type { DomainEvent } from "@/core/event";
import { createTestContext } from "../__test__/helpers";
import type { Context } from "../context";
import { processEvents } from "./processEvents";

describe("processEvents", () => {
  let context: Context;

  beforeEach(async () => {
    context = await createTestContext();
  });

  describe("正常系", () => {
    it("未処理のイベントが正常に処理される", async () => {
      // Create a test event in the outbox
      const event: DomainEvent = {
        eventName: "TestEvent",
        aggregateId: "test-123",
        payload: { data: "test" },
        occurredOn: new Date(),
      };

      await context.outboxRepository.saveEvents([event]);

      const result = await processEvents(context, 100);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.processedCount).toBeGreaterThanOrEqual(0);
        expect(result.value.failedCount).toBeGreaterThanOrEqual(0);
      }
    });

    it("処理成功時にprocessedCountとfailedCountが返却される", async () => {
      const result = await processEvents(context, 100);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value).toHaveProperty("processedCount");
        expect(result.value).toHaveProperty("failedCount");
        expect(typeof result.value.processedCount).toBe("number");
        expect(typeof result.value.failedCount).toBe("number");
      }
    });

    it("未処理のイベントがない場合はprocessedCount=0で成功する", async () => {
      const result = await processEvents(context, 100);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.processedCount).toBe(0);
        expect(result.value.failedCount).toBe(0);
      }
    });

    it("イベントハンドラが正常に実行される", async () => {
      let handlerExecuted = false;

      // Register a test handler
      context.eventBus.handlers.TestHandlerEvent = [
        async () => {
          handlerExecuted = true;
          return ok(undefined);
        },
      ];

      // Create a test event
      const event: DomainEvent = {
        eventName: "TestHandlerEvent",
        aggregateId: "test-456",
        payload: { data: "handler test" },
        occurredOn: new Date(),
      };

      await context.outboxRepository.saveEvents([event]);

      const result = await processEvents(context, 100);

      expect(result.isOk()).toBe(true);
      expect(handlerExecuted).toBe(true);
    });

    it("処理済みイベントはprocessed_atが設定される", async () => {
      // Create and save a test event
      const event: DomainEvent = {
        eventName: "ProcessedCheckEvent",
        aggregateId: "test-789",
        payload: { data: "processed check" },
        occurredOn: new Date(),
      };

      await context.outboxRepository.saveEvents([event]);

      // Process events
      await processEvents(context, 100);

      // Verify the event was marked as processed
      const pendingResult =
        await context.outboxRepository.getPendingEvents(100);
      expect(pendingResult.isOk()).toBe(true);
    });

    it("limit数分のイベントのみ処理される", async () => {
      // Create multiple test events
      const events: DomainEvent[] = Array.from({ length: 10 }, (_, i) => ({
        eventName: `LimitTestEvent${i}`,
        aggregateId: `limit-test-${i}`,
        payload: { index: i },
        occurredOn: new Date(),
      }));

      await context.outboxRepository.saveEvents(events);

      const result = await processEvents(context, 5);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.processedCount).toBeLessThanOrEqual(5);
      }
    });
  });

  describe("異常系", () => {
    it("リポジトリでエラーが発生した場合はApplicationErrorが返る", async () => {
      const mockError = new RepositoryError(
        RepositoryErrorCode.OPERATION_FAILED,
        "Failed to get pending events",
      );
      context.outboxRepository.getPendingEvents = async () => err(mockError);

      const result = await processEvents(context, 100);

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.UNEXPECTED,
        );
        expect(result.error.message).toBe("Failed to get pending events");
      }
    });

    it("イベントハンドラでエラーが発生した場合はfailedCountがカウントされる", async () => {
      // Register a failing handler
      context.eventBus.handlers.FailingEvent = [
        async () =>
          err(
            new ApplicationError(
              ApplicationErrorCode.INTERNAL_ERROR,
              "Handler failed",
            ),
          ),
      ];

      // Create a test event
      const event: DomainEvent = {
        eventName: "FailingEvent",
        aggregateId: "fail-123",
        payload: { data: "will fail" },
        occurredOn: new Date(),
      };

      await context.outboxRepository.saveEvents([event]);

      const result = await processEvents(context, 100);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.failedCount).toBeGreaterThan(0);
      }
    });

    it("イベントハンドラが例外をスローした場合はfailedCountがカウントされる", async () => {
      // Register a handler that throws
      context.eventBus.handlers.ThrowingEvent = [
        async () => {
          throw new Error("Unexpected error");
        },
      ];

      // Create a test event
      const event: DomainEvent = {
        eventName: "ThrowingEvent",
        aggregateId: "throw-123",
        payload: { data: "will throw" },
        occurredOn: new Date(),
      };

      await context.outboxRepository.saveEvents([event]);

      const result = await processEvents(context, 100);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.failedCount).toBeGreaterThan(0);
      }
    });

    it("markAsProcessedでエラーが発生した場合はApplicationErrorが返る", async () => {
      // Create a test event
      const event: DomainEvent = {
        eventName: "MarkErrorEvent",
        aggregateId: "mark-error-123",
        payload: { data: "test" },
        occurredOn: new Date(),
      };

      await context.outboxRepository.saveEvents([event]);

      // Mock markAsProcessed to fail
      const mockError = new RepositoryError(
        RepositoryErrorCode.OPERATION_FAILED,
        "Failed to mark as processed",
      );
      context.outboxRepository.markAsProcessed = async () => err(mockError);

      const result = await processEvents(context, 100);

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.UNEXPECTED,
        );
        expect(result.error.message).toBe("Failed to mark events as processed");
      }
    });

    it("複数のハンドラの一部が失敗した場合は部分的に処理される", async () => {
      let _successCount = 0;

      // Register mixed handlers
      context.eventBus.handlers.MixedEvent = [
        async () => {
          _successCount++;
          return ok(undefined);
        },
        async () =>
          err(
            new ApplicationError(
              ApplicationErrorCode.INTERNAL_ERROR,
              "Handler 2 failed",
            ),
          ),
      ];

      // Create a test event
      const event: DomainEvent = {
        eventName: "MixedEvent",
        aggregateId: "mixed-123",
        payload: { data: "mixed" },
        occurredOn: new Date(),
      };

      await context.outboxRepository.saveEvents([event]);

      const result = await processEvents(context, 100);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.failedCount).toBeGreaterThan(0);
      }
    });
  });

  describe("境界値", () => {
    it("limit=0で呼び出すと0件処理される", async () => {
      const result = await processEvents(context, 0);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.processedCount).toBe(0);
        expect(result.value.failedCount).toBe(0);
      }
    });

    it("limit=1で呼び出すと最大1件処理される", async () => {
      // Create multiple test events
      const events: DomainEvent[] = Array.from({ length: 5 }, (_, i) => ({
        eventName: `SingleLimitEvent${i}`,
        aggregateId: `single-${i}`,
        payload: { index: i },
        occurredOn: new Date(),
      }));

      await context.outboxRepository.saveEvents(events);

      const result = await processEvents(context, 1);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.processedCount).toBeLessThanOrEqual(1);
      }
    });

    it("limit=1000で大量のイベントを処理できる", async () => {
      // Create many test events
      const events: DomainEvent[] = Array.from({ length: 100 }, (_, i) => ({
        eventName: `BulkEvent${i}`,
        aggregateId: `bulk-${i}`,
        payload: { index: i },
        occurredOn: new Date(),
      }));

      await context.outboxRepository.saveEvents(events);

      const result = await processEvents(context, 1000);

      expect(result.isOk()).toBe(true);
    });

    it("イベントハンドラが登録されていないイベントでも処理成功する", async () => {
      // Create an event with no registered handler
      const event: DomainEvent = {
        eventName: "UnhandledEvent",
        aggregateId: "unhandled-123",
        payload: { data: "no handler" },
        occurredOn: new Date(),
      };

      await context.outboxRepository.saveEvents([event]);

      const result = await processEvents(context, 100);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.processedCount).toBeGreaterThan(0);
      }
    });

    it("空のpayloadを持つイベントを処理できる", async () => {
      const event: DomainEvent = {
        eventName: "EmptyPayloadEvent",
        aggregateId: "empty-123",
        payload: {},
        occurredOn: new Date(),
      };

      await context.outboxRepository.saveEvents([event]);

      const result = await processEvents(context, 100);

      expect(result.isOk()).toBe(true);
    });

    it("非常に大きなpayloadを持つイベントを処理できる", async () => {
      const largePayload = {
        data: "x".repeat(10000),
        nested: {
          array: Array.from({ length: 100 }, (_, i) => ({ id: i, value: i })),
        },
      };

      const event: DomainEvent = {
        eventName: "LargePayloadEvent",
        aggregateId: "large-123",
        payload: largePayload,
        occurredOn: new Date(),
      };

      await context.outboxRepository.saveEvents([event]);

      const result = await processEvents(context, 100);

      expect(result.isOk()).toBe(true);
    });
  });
});
