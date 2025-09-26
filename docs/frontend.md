# Frontend Implementation

## Server Action

```typescript
// src/actions/post.ts

import * as z from "zod";
import { revalidatePath } from "next/navigation";
import { validate } from "@/lib/validation";
import { postIdSchema, postContentSchema, postStatusSchema } from "@/core/domain/post/valueObject";
import { createPost } from "@/core/application/post/createPost";
import type { FormState } from "@/lib/formState";
import { context } from "./context";

export const createPostFormSchema = z.object({
  content: postContentSchema,
  status: postStatusSchema,
});

export async function createPostAction(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const input = {
    content: formData.get("content"),
    status: formData.get("status"),
  };

  const validated = validate(createPostFormSchema, input);
  if (validated.isErr()) {
    return {
      input,
      error: validated.error,
    };
  }

  const result = await createPost(context, validated.value);
  if (result.isErr()) {
    return {
      input,
      error: result.error,
    };
  }

  revalidatePath(`/post/${input.id}`);

  return {
    input,
    result: result.value,
    error: null
  };
}
```

## Client Component

```typescript
// src/components/post/PostCreateForm.tsx
"use client";

import { useActionState, startTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createPostAction, createPostFormSchema } from "@/actions/post";
// ...

type CreatePostForm = z.infer<typeof createPostFormSchema>;

export function PostCreateForm() {
  const defaultInput = {
    content: "",
    status: "draft" as const,
  };

  const form = useForm<CreatePostForm>({
    resolver: zodResolver(createPostFormSchema),
    defaultValues: defaultInput,
  });

  const [formState, formAction, isPending] = useActionState(
    createPostAction,
    { input: defaultInput, error: null }
  );

  const onSubmit = (data: CreatePostForm) => {
    startTransition(() => {
      formAction(data);
    });
  };

  return (
      <Form {...form}>
        <form 
          action={formAction} 
          onSubmit={form.handleSubmit(onSubmit)}
        >
          <FormField
            control={form.control}
            name="content"
            render={({ field }) => /* FormItem */}
          />

          // ...
        </form>
      </Form>
    </div>
  );
}
```
