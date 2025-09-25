# Backend Implementation

## Schemas example

```typescript
// src/core/domain/post/schema.ts

import * as z from "zod";
import { v7 as uuidv7 } from "uuid";

export const postIdSchema = z.uuid().brand<"PostId">();
export const postContentSchema = z.string().min(1).max(500);
export const postSchema = z.object({
  id: postIdSchema,
  content: postContentSchema,
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const createPostParamsSchema = z.object({
  content: postContentSchema,
});

export const updatePostFormSchema = z.object({
  id: postIdSchema,
  content: postContentSchema,
});
```

## Entities example

```typescript
// src/core/domain/post/entity.ts

import * as z from "zod";
import { validate } from "@/lib/validation";
import type { ValidationError } from "@/core/error/domain";
import { postIdSchema, postContentSchema, postSchema, createPostParamsSchema } from "./schema";
import { type PostId, generatePostId } from "./valueObject";

export type Post = z.infer<typeof postSchema>;

export function reconstructPost(data: {
  id: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
}): Result<Post, ValidationError> {
  return validate(postSchema, data);
}

export type CreatePostParams = z.infer<typeof createPostParamsSchema>;

export function createPost(params: CreatePostParams): Result<Post, ValidationError> {
  return validate(createPostParamsSchema, params)
    .map((validated) => {
      const now = new Date(); 
      return {
        id: generatePostId(),
        content: validated.content,
        createdAt: now,
        updatedAt: now,
      };
    });
}

export function updatePostContent(post: Post, newContent: string): Result<Post, ValidationError> {
  return validate(postContentSchema, newContent)
    .map((validated) => {
      return {
        ...post,
        content: validated,
        updatedAt: new Date(),
      };
    });
}

// Other behaviors or entities...
```

## Value Objects example

```typescript
// src/core/domain/post/valueObject.ts

import * as z from "zod";
import { v7 as uuidv7 } from "uuid";
import { postIdSchema } from "./schema";

export type PostId = z.infer<typeof postIdSchema>;

export function generatePostId(): PostId {
  return uuidv7() as PostId;
}

// Other methods or value objects...

```

## Ports example

```typescript
// src/core/domain/post/ports/postRepository.ts

import type { Result } from "neverthrow";
import type { Pagination } from "@/lib/pagination";
import type { RepositoryError } from "@/core/error/adapter";
import type { Post } from "@/domain/post/entity";
import type { UserId } from "@/domain/user/valueObject";

export interface PostRepository {
  save(post: Post): Promise<Result<Post, RepositoryError>>;
  findByUserId(userId: UserId, pagination: Pagination): Promise<Result<{ items: Post[], count: number }, RepositoryError>>;
  // Other repository methods...
}
```

```typescript
// src/core/domain/file/ports/storageManager.ts

import type { ExternalServiceError } from "@/core/error/adapter";

export interface StorageManager {
  uploadFile(/* Arguments */): Promise<Result<File, ExternalServiceError>>;
  // Other storage management methods...
}
```

## Adapters example

```typescript
// src/core/adapters/drizzlePglite/postRepository.ts

import { type Result, ok, err } from "neverthrow";
import type { Pagination } from "@/lib/pagination";
import type { RepositoryError } from "@/core/error/adapter";
import { type Post, reconstructPost } from "@/domain/post/entity";
import type { UserId } from "@/domain/user/valueObject";
import type { PostRepository } from "@/domain/post/ports/postRepository";
import type { Database } from "./database";

export class DrizzlePglitePostRepository implements PostRepository {
  constructor(private readonly db: Database) {}

  async save(post: Post): Promise<Result<Post, RepositoryError>> {
    try {
      const result = await this.db
        .insert(posts)
        .values(post)
        .returning();

      const post = result[0];
      if (!post) {
        return err(new RepositoryError("Failed to create post"));
      }

      return reconstructPost(post).mapErr((error) => {
        return new RepositoryError("Invalid post data", error);
      });
    } catch (error) {
      return err(new RepositoryError("Failed to create post", error));
    }
  }

  async listByUserId(userId: UserId, pagination: Pagination): Promise<Result<{ items: Post[], count: number }, RepositoryError>> {
    const limit = pagination.limit;
    const offset = (pagination.page - 1) * pagination.limit;

    try {
      const [items, countResult] = await Promise.all([
        this.db
          .select()
          .from(posts)
          .where(eq(posts.userId, userId))
          .limit(limit)
          .offset(offset),
        this.db
          .select({ count: sql`count(*)` })
          .from(posts)
          .where(eq(posts.userId, userId)),
      ]);

      return ok({
        items: items
          .map((item) => reconstructPost(item).unwrapOr(null))
          .filter((item) => item !== null),
        count: Number(countResult[0].count),
      });
    } catch (error) {
      return err(new RepositoryError("Failed to list posts", error));
    }
  }
}
```

## Database schema example

```typescript
// src/core/adapters/drizzlePglite/schema.ts

import { v7 as uuidv7 } from "uuid";

export const posts = pgTable(
  "posts",
  {
    id: text("id").primaryKey(),
    // Other fields...
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow().$onUpdate(() => new Date()),
  },
);
```

## Application Service example

```typescript
// src/core/application/post/createPost.ts

import { Result } from "neverthrow";
import { createPost } from "@/domain/post/entity";
import type { PostRepository } from "@/domain/post/ports/postRepository";
import type { Context } from "../context";

export type CreatePostInput = {
  content: string;
};

export async function createPost(
  context: Context,
  input: CreatePostInput
): Promise<Result<Post, RepositoryError>> {
  return createPost(input)
    .andThen((post) => {
      return context.postRepository.save(post);
    })
    .mapErr((error) => {
      return new ApplicationError("Invalid input", error);
    });
}
```

## Context object example

```typescript
// Context object for specific environment
// ex: src/actions/context.ts

export const envSchema = z.object({
  DATABASE_URL: z.string(),
  // Other environment variables...
});

export type Env = z.infer<typeof envSchema>;

const env = envSchema.safeParse(process.env);
if (!env.success) {
  throw new Error(/* Zod errors */);
}

const db = getDatabase(env.data.DATABASE_URL);

export const context = {
  postRepository: new DrizzlePglitePostRepository(db),
  storageManager: new S3StorageManager(/* S3 client */),
  // Ohter adapters...
};
```
