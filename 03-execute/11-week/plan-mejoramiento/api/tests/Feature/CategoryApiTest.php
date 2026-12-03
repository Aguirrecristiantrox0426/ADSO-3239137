<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Tool;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class CategoryApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->authenticateAs('administrator');
    }

    public function test_administrator_can_manage_categories(): void
    {
        $created = $this->postJson('/api/v1/categories', [
            'name' => 'Herramientas de medición',
            'description' => 'Instrumentos para mediciones de obra.',
        ])->assertCreated();

        $categoryId = $created->json('data.id');

        $this->getJson('/api/v1/categories')
            ->assertOk()
            ->assertJsonPath('data.0.id', $categoryId);

        $this->putJson("/api/v1/categories/{$categoryId}", [
            'name' => 'Herramientas de medición y nivelación',
        ])->assertOk()
            ->assertJsonPath('data.name', 'Herramientas de medición y nivelación');

        $this->deleteJson("/api/v1/categories/{$categoryId}")->assertOk();
        $this->assertSoftDeleted('categories', ['id' => $categoryId]);
    }

    public function test_advisor_cannot_list_or_manage_categories(): void
    {
        Sanctum::actingAs(User::factory()->create([
            'role' => 'advisor',
            'is_active' => true,
        ]));

        $this->getJson('/api/v1/categories')->assertForbidden();
        $this->postJson('/api/v1/categories', ['name' => 'Corte'])->assertForbidden();
    }

    public function test_category_with_active_tools_cannot_be_deactivated(): void
    {
        $category = Category::create(['name' => 'Eléctricas']);
        Tool::create([
            'category_id' => $category->id,
            'name' => 'Taladro industrial',
            'total_quantity' => 2,
            'available_quantity' => 2,
        ]);

        $this->deleteJson("/api/v1/categories/{$category->id}")
            ->assertConflict();

        $this->assertDatabaseHas('categories', ['id' => $category->id, 'deleted_at' => null]);
    }
}
