<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Post\StorePostRequest;
use App\Http\Requests\Post\UpdatePostRequest;
use App\Http\Resources\PostResource;
use App\Models\Post;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Gate;

class PostController extends Controller
{
    private const ALLOWED_PER_PAGE = [5, 10];

    private const DEFAULT_PER_PAGE = 5;

    /**
     * Display a server-side paginated list of posts.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $requestedPerPage = $request->integer('per_page', self::DEFAULT_PER_PAGE);
        $perPage = in_array($requestedPerPage, self::ALLOWED_PER_PAGE, true)
            ? $requestedPerPage
            : self::DEFAULT_PER_PAGE;

        $query = Post::query()
            ->with('user:id,name,email,created_at');

        if ($search = trim((string) $request->query('search', ''))) {
            $query->where(function ($subQuery) use ($search): void {
                $subQuery
                    ->where('title', 'like', "%{$search}%")
                    ->orWhere('body', 'like', "%{$search}%");
            });
        }

        if ($request->boolean('mine') && $request->user()) {
            $query->where('user_id', $request->user()->id);
        }

        $posts = $query
            ->latest('created_at')
            ->latest('id')
            ->paginate($perPage);

        return PostResource::collection($posts);
    }

    /**
     * Store a newly created post owned by the authenticated user.
     */
    public function store(StorePostRequest $request): JsonResponse
    {
        $post = $request->user()->posts()->create($request->validated());
        $post->load('user:id,name,email,created_at');

        return response()->json([
            'message' => 'Post created successfully.',
            'data' => new PostResource($post),
        ], 201);
    }

    /**
     * Display the specified post.
     */
    public function show(Post $post): JsonResponse
    {
        $post->load('user:id,name,email,created_at');

        return response()->json([
            'data' => new PostResource($post),
        ], 200);
    }

    /**
     * Update the specified post if owned by the authenticated user.
     */
    public function update(UpdatePostRequest $request, Post $post): JsonResponse
    {
        Gate::authorize('update', $post);

        $post->update($request->validated());
        $post->load('user:id,name,email,created_at');

        return response()->json([
            'message' => 'Post updated successfully.',
            'data' => new PostResource($post),
        ], 200);
    }

    /**
     * Remove the specified post if owned by the authenticated user.
     */
    public function destroy(Post $post): JsonResponse
    {
        Gate::authorize('delete', $post);

        $post->delete();

        return response()->json([
            'message' => 'Post deleted successfully.',
        ], 200);
    }
}

