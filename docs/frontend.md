# Frontend Implementation

## Server Action

```typescript
// src/actions/post.ts
import { revalidatePath } from "next/navigation";
import { validate } from "@/lib/validation";
import { updatePostFormSchema } from "@/core/domain/post/schema";
import { updatePost } from "@/core/application/post/updatePost";
import type { FormState } from "@/lib/formState";
import { context } from "./context";

export async function updatePostAction(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const input = {
    id: formData.get("id"),
    content: formData.get("content"),
  };

  const validated = validate(updatePostFormSchema, input);
  if (validated.isErr()) {
    return {
      input,
      error: validated.error,
    };
  }

  const result = await updatePost(context, validated.value);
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
// src/components/post/PostUpdateForm.tsx
"use client";

import { useActionState, startTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { updatePostFormSchema } from "@/core/domain/post/schema";
import { updatePostAction } from "@/actions/post";
// ...

type UpdatePostForm = z.infer<typeof updatePostFormSchema>;

interface Props {
  post: Post;
}

export function PostUpdateForm({ post }: Props) {
  const form = useForm<UpdatePostForm>({
    resolver: zodResolver(updatePostFormSchema),
    defaultValues: post,
  });

  const [formState, formAction, isPending] = useActionState(
    updatePostAction,
    { input: post, error: null }
  );

  const onSubmit = (data: UpdatePostForm) => {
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
