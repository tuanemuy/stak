import type { DomainEvent } from "@/core/event";
import type {
  Email,
  IpAddress,
  PlanType,
  SessionId,
  UserId,
  Username,
} from "./valueObject";

export interface UserRegisteredEvent extends DomainEvent {
  readonly eventName: "UserRegistered";
  readonly aggregateId: UserId;
  readonly occurredOn: Date;
  readonly payload: {
    userId: UserId;
    email: Email;
    username: Username;
  };
}

export function createUserRegisteredEvent(
  userId: UserId,
  email: Email,
  username: Username,
): UserRegisteredEvent {
  return {
    eventName: "UserRegistered",
    aggregateId: userId,
    occurredOn: new Date(),
    payload: {
      userId,
      email,
      username,
    },
  };
}

export interface UserLoggedInEvent extends DomainEvent {
  readonly eventName: "UserLoggedIn";
  readonly aggregateId: UserId;
  readonly occurredOn: Date;
  readonly payload: {
    userId: UserId;
    sessionId: SessionId;
    ipAddress: IpAddress;
  };
}

export function createUserLoggedInEvent(
  userId: UserId,
  sessionId: SessionId,
  ipAddress: IpAddress,
): UserLoggedInEvent {
  return {
    eventName: "UserLoggedIn",
    aggregateId: userId,
    occurredOn: new Date(),
    payload: {
      userId,
      sessionId,
      ipAddress,
    },
  };
}

export interface PasswordChangedEvent extends DomainEvent {
  readonly eventName: "PasswordChanged";
  readonly aggregateId: UserId;
  readonly occurredOn: Date;
  readonly payload: {
    userId: UserId;
  };
}

export function createPasswordChangedEvent(
  userId: UserId,
): PasswordChangedEvent {
  return {
    eventName: "PasswordChanged",
    aggregateId: userId,
    occurredOn: new Date(),
    payload: {
      userId,
    },
  };
}

export interface EmailVerifiedEvent extends DomainEvent {
  readonly eventName: "EmailVerified";
  readonly aggregateId: UserId;
  readonly occurredOn: Date;
  readonly payload: {
    userId: UserId;
    email: Email;
  };
}

export function createEmailVerifiedEvent(
  userId: UserId,
  email: Email,
): EmailVerifiedEvent {
  return {
    eventName: "EmailVerified",
    aggregateId: userId,
    occurredOn: new Date(),
    payload: {
      userId,
      email,
    },
  };
}

export interface TwoFactorEnabledEvent extends DomainEvent {
  readonly eventName: "TwoFactorEnabled";
  readonly aggregateId: UserId;
  readonly occurredOn: Date;
  readonly payload: {
    userId: UserId;
  };
}

export function createTwoFactorEnabledEvent(
  userId: UserId,
): TwoFactorEnabledEvent {
  return {
    eventName: "TwoFactorEnabled",
    aggregateId: userId,
    occurredOn: new Date(),
    payload: {
      userId,
    },
  };
}

export interface PlanUpgradedEvent extends DomainEvent {
  readonly eventName: "PlanUpgraded";
  readonly aggregateId: UserId;
  readonly occurredOn: Date;
  readonly payload: {
    userId: UserId;
    fromPlan: PlanType;
    toPlan: PlanType;
  };
}

export function createPlanUpgradedEvent(
  userId: UserId,
  fromPlan: PlanType,
  toPlan: PlanType,
): PlanUpgradedEvent {
  return {
    eventName: "PlanUpgraded",
    aggregateId: userId,
    occurredOn: new Date(),
    payload: {
      userId,
      fromPlan,
      toPlan,
    },
  };
}

export interface AccountDeletedEvent extends DomainEvent {
  readonly eventName: "AccountDeleted";
  readonly aggregateId: UserId;
  readonly occurredOn: Date;
  readonly payload: {
    userId: UserId;
    reason?: string;
  };
}

export function createAccountDeletedEvent(
  userId: UserId,
  reason?: string,
): AccountDeletedEvent {
  return {
    eventName: "AccountDeleted",
    aggregateId: userId,
    occurredOn: new Date(),
    payload: {
      userId,
      reason,
    },
  };
}
