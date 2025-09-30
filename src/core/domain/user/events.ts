import type { DomainEvent } from "@/core/event";
import type { Email, UserId, UserName } from "./valueObject";

export interface UserRegisteredEvent
  extends DomainEvent<{
    userId: UserId;
    email: Email;
    name: UserName;
    registeredAt: Date;
  }> {
  readonly eventName: "UserRegistered";
  payload: {
    userId: UserId;
    email: Email;
    name: UserName;
    registeredAt: Date;
  };
}

export function createUserRegisteredEvent(
  userId: UserId,
  email: Email,
  name: UserName,
  registeredAt: Date,
): UserRegisteredEvent {
  return {
    eventName: "UserRegistered",
    aggregateId: userId,
    occurredOn: registeredAt,
    payload: { userId, email, name, registeredAt },
  };
}

export interface UserEmailUpdatedEvent
  extends DomainEvent<{
    userId: UserId;
    oldEmail: Email;
    newEmail: Email;
    updatedAt: Date;
  }> {
  readonly eventName: "UserEmailUpdated";
  payload: {
    userId: UserId;
    oldEmail: Email;
    newEmail: Email;
    updatedAt: Date;
  };
}

export function createUserEmailUpdatedEvent(
  userId: UserId,
  oldEmail: Email,
  newEmail: Email,
  updatedAt: Date,
): UserEmailUpdatedEvent {
  return {
    eventName: "UserEmailUpdated",
    aggregateId: userId,
    occurredOn: updatedAt,
    payload: { userId, oldEmail, newEmail, updatedAt },
  };
}

export interface UserPasswordUpdatedEvent
  extends DomainEvent<{
    userId: UserId;
    updatedAt: Date;
  }> {
  readonly eventName: "UserPasswordUpdated";
  payload: {
    userId: UserId;
    updatedAt: Date;
  };
}

export function createUserPasswordUpdatedEvent(
  userId: UserId,
  updatedAt: Date,
): UserPasswordUpdatedEvent {
  return {
    eventName: "UserPasswordUpdated",
    aggregateId: userId,
    occurredOn: updatedAt,
    payload: { userId, updatedAt },
  };
}

export interface UserDeletedEvent
  extends DomainEvent<{
    userId: UserId;
    email: Email;
    deletedAt: Date;
  }> {
  readonly eventName: "UserDeleted";
  payload: {
    userId: UserId;
    email: Email;
    deletedAt: Date;
  };
}

export function createUserDeletedEvent(
  userId: UserId,
  email: Email,
  deletedAt: Date,
): UserDeletedEvent {
  return {
    eventName: "UserDeleted",
    aggregateId: userId,
    occurredOn: deletedAt,
    payload: { userId, email, deletedAt },
  };
}
