"use client";

import { useRouter } from "next/navigation";
import { PostForm } from "@/components/PostForm";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { createPost } from "@/lib/services/posts";
import type { PostPayload } from "@/types/api";

export default function CreatePostPage() {
  const router = useRouter();

  const handleCreate = async (payload: PostPayload) => {
    const response = await createPost(payload);
    router.push(`/posts/${response.data.id}`);
  };

  return (
    <ProtectedRoute>
      <div className="mx-auto max-w-3xl">
        <PostForm mode="create" cancelHref="/posts" onSubmit={handleCreate} />
      </div>
    </ProtectedRoute>
  );
}

