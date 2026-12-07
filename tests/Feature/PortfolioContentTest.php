<?php

namespace Tests\Feature;

use App\Models\Experience;
use App\Models\Project;
use App\Models\Setting;
use App\Models\Skill;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class PortfolioContentTest extends TestCase
{
    use RefreshDatabase;

    private string $directory;

    protected function setUp(): void
    {
        parent::setUp();

        $this->app->useDatabasePath(storage_path('framework/testing/portfolio'));
        $this->directory = database_path('content');
        File::deleteDirectory($this->directory);
    }

    protected function tearDown(): void
    {
        File::deleteDirectory($this->directory);

        parent::tearDown();
    }

    public function test_content_round_trips_through_export_and_import_without_the_cv(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('uploads/projects/cover.jpg', 'cover-bytes');
        Storage::disk('public')->put('uploads/projects/gallery.jpg', 'gallery-bytes');

        $project = Project::factory()->create(['slug' => 'motriks', 'cover_image' => 'uploads/projects/cover.jpg']);
        $project->images()->create(['path' => 'uploads/projects/gallery.jpg', 'sort_order' => 0]);
        Experience::query()->create(['type' => 'work', 'title_fr' => 'Développeur', 'organization' => 'Mundo-Tech', 'period' => '2026']);
        Skill::query()->create(['name' => 'Laravel', 'category' => 'backend', 'sort_order' => 0]);
        Setting::putMany(['name' => 'Oscar', 'cv_pdf' => 'profile/cv.pdf']);

        $this->artisan('portfolio:export')->assertSuccessful();

        $manifest = json_decode(File::get($this->directory.'/portfolio.json'), true);
        $this->assertArrayNotHasKey('cv_pdf', $manifest['settings']);

        Project::query()->delete();
        Experience::query()->delete();
        Skill::query()->delete();
        Setting::query()->delete();
        Storage::fake('public');

        $this->artisan('portfolio:import', ['--force' => true])->assertSuccessful();

        $restored = Project::query()->where('slug', 'motriks')->sole();
        $this->assertSame('uploads/projects/cover.jpg', $restored->cover_image);
        $this->assertSame(['uploads/projects/gallery.jpg'], $restored->images()->pluck('path')->all());
        $this->assertSame('Mundo-Tech', Experience::query()->sole()->organization);
        $this->assertSame('Laravel', Skill::query()->sole()->name);
        $this->assertSame('Oscar', Setting::allAsArray()['name']);
        $this->assertArrayNotHasKey('cv_pdf', Setting::allAsArray());
        Storage::disk('public')->assertExists('uploads/projects/cover.jpg');
        $this->assertSame('gallery-bytes', Storage::disk('public')->get('uploads/projects/gallery.jpg'));
    }

    public function test_import_fails_cleanly_when_nothing_was_exported(): void
    {
        $this->artisan('portfolio:import', ['--force' => true])->assertFailed();
    }
}
