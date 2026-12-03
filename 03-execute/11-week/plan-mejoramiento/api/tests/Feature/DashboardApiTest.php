<?php

namespace Tests\Feature;

use App\Models\Advisor;
use App\Models\Customer;
use App\Models\Rental;
use App\Models\Tool;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DashboardApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_dashboard_reports_operational_metrics(): void
    {
        $this->authenticateAs('administrator');
        Tool::create(['name' => 'Martillo', 'total_quantity' => 5, 'available_quantity' => 3]);
        $customer = Customer::create([
            'full_name' => 'Ana Torres',
            'identification_number' => '1001001001',
            'phone' => '3000000000',
        ]);
        $advisor = Advisor::create([
            'full_name' => 'Jorge Pérez',
            'identification_number' => '2002002002',
            'email' => 'jorge@example.test',
        ]);
        Rental::create([
            'customer_id' => $customer->id,
            'advisor_id' => $advisor->id,
            'rental_date' => now('UTC')->toDateString(),
            'due_date' => now('UTC')->addDays(7)->toDateString(),
            'status' => 'completed',
        ]);

        $this->getJson('/api/v1/dashboard')
            ->assertOk()
            ->assertJsonPath('data.metrics.total_tools', 5)
            ->assertJsonPath('data.metrics.available_tools', 3)
            ->assertJsonPath('data.metrics.completed_rentals', 1)
            ->assertJsonPath('data.metrics.registered_customers', 1)
            ->assertJsonPath('data.metrics.registered_advisors', 1);
    }
}
