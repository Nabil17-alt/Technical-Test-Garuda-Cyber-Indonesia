<?php

namespace Tests\Feature;

use App\Models\Post;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class PostTest extends TestCase
{
    use RefreshDatabase;

    public function test_all_post_endpoints_require_authentication(): void
    {
        $post = Post::factory()->create();

        $this->getJson('/api/posts')->assertStatus(401);
        $this->getJson("/api/posts/{$post->id}")->assertStatus(401);
        $this->postJson('/api/posts', ['title' => 'Test', 'body' => 'Body content here'])->assertStatus(401);
        $this->putJson("/api/posts/{$post->id}", ['title' => 'Updated', 'body' => 'Updated body content'])->assertStatus(401);
        $this->deleteJson("/api/posts/{$post->id}")->assertStatus(401);
    }

    public function test_authenticated_user_can_list_paginated_posts(): void
    {
        $user = User::factory()->create();
        Post::factory()->count(12)->create(['user_id' => $user->id]);

        Sanctum::actingAs($user);

        // Default server-side pagination: 5 items per page
        $defaultPage = $this->getJson('/api/posts');
        $defaultPage
            ->assertStatus(200)
            ->assertJsonCount(5, 'data')
            ->assertJsonPath('meta.per_page', 5)
            ->assertJsonPath('meta.total', 12)
            ->assertJsonPath('meta.last_page', 3);

        // Optional 10 items per page
        $tenPerPage = $this->getJson('/api/posts?per_page=10&page=2');
        $tenPerPage
            ->assertStatus(200)
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('meta.per_page', 10)
            ->assertJsonPath('meta.current_page', 2);
    }

    public function test_authenticated_user_can_view_single_post_and_404_when_missing(): void
    {
        $user = User::factory()->create();
        $post = Post::factory()->create(['user_id' => $user->id]);

        Sanctum::actingAs($user);

        $this->getJson("/api/posts/{$post->id}")
            ->assertStatus(200)
            ->assertJsonPath('data.id', $post->id)
            ->assertJsonPath('data.title', $post->title)
            ->assertJsonPath('data.is_owner', true);

        $this->getJson('/api/posts/99999')
            ->assertStatus(404)
            ->assertJsonPath('message', 'Resource not found.');
    }

    public function test_authenticated_user_can_create_post_and_validation_returns_422(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $this->postJson('/api/posts', [
            'title' => 'Hi',
            'body' => 'Too short',
        ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['title', 'body']);

        $response = $this->postJson('/api/posts', [
            'title' => 'Integrating Laravel and Next.js',
            'body' => 'This is a detailed post body explaining the integration cleanly.',
        ]);

        $response
            ->assertStatus(201)
            ->assertJsonPath('data.title', 'Integrating Laravel and Next.js')
            ->assertJsonPath('data.user_id', $user->id)
            ->assertJsonPath('data.is_owner', true);

        $this->assertDatabaseHas('posts', [
            'title' => 'Integrating Laravel and Next.js',
            'user_id' => $user->id,
        ]);
    }

    public function test_owner_can_update_and_delete_own_post(): void
    {
        $owner = User::factory()->create();
        $post = Post::factory()->create(['user_id' => $owner->id]);

        Sanctum::actingAs($owner);

        $this->putJson("/api/posts/{$post->id}", [
            'title' => 'Updated Post Title',
            'body' => 'This post body has been updated by the original owner.',
        ])
            ->assertStatus(200)
            ->assertJsonPath('data.title', 'Updated Post Title');

        $this->deleteJson("/api/posts/{$post->id}")
            ->assertStatus(200)
            ->assertJsonPath('message', 'Post deleted successfully.');

        $this->assertDatabaseMissing('posts', ['id' => $post->id]);
    }

    public function test_non_owner_cannot_update_or_delete_another_users_post(): void
    {
        $owner = User::factory()->create();
        $otherUser = User::factory()->create();
        $post = Post::factory()->create(['user_id' => $owner->id]);

        Sanctum::actingAs($otherUser);

        // Non-owner can still view post details
        $this->getJson("/api/posts/{$post->id}")
            ->assertStatus(200)
            ->assertJsonPath('data.is_owner', false);

        // Non-owner receives 403 Forbidden on update and delete
        $this->putJson("/api/posts/{$post->id}", [
            'title' => 'Hijacked Title',
            'body' => 'Attempting to overwrite another user post body.',
        ])->assertStatus(403);

        $this->deleteJson("/api/posts/{$post->id}")->assertStatus(403);

        $this->assertDatabaseHas('posts', ['id' => $post->id, 'title' => $post->title]);
    }
}

