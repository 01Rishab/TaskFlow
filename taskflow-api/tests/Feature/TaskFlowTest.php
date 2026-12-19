<?php

namespace Tests\Feature;

use App\Models\Task;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TaskFlowTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_register_and_get_token(): void
    {
        $this->postJson('/api/register', [
            'name' => 'Test User',
            'email' => 'test@example.com',
            'password' => '123456',
            'password_confirmation' => '123456',
        ])->assertStatus(201)->assertJsonStructure(['access_token']);
    }

    public function test_tasks_require_authentication(): void
    {
        $this->getJson('/api/tasks')->assertStatus(401);
    }

    public function test_user_can_create_and_list_own_tasks(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user, 'api')
            ->postJson('/api/tasks', ['title' => 'Learn CI/CD'])
            ->assertStatus(201);

        $this->actingAs($user, 'api')
            ->getJson('/api/tasks')
            ->assertOk()
            ->assertJsonCount(1);
    }

    public function test_task_title_is_required(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user, 'api')
            ->postJson('/api/tasks', [])
            ->assertStatus(422);
    }

    public function test_user_cannot_see_another_users_task(): void
    {
        $user = User::factory()->create();
        $other = User::factory()->create();
        $task = Task::create(['user_id' => $other->id, 'title' => 'Private']);

        $this->actingAs($user, 'api')
            ->getJson("/api/tasks/{$task->id}")
            ->assertStatus(403);
    }
}