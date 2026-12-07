<?php

namespace App\Support;

use App\Models\EstimatorOption;
use App\Models\Experience;
use App\Models\Pack;
use App\Models\Project;
use App\Models\Service;
use App\Models\Setting;
use App\Models\Skill;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

/**
 * Moves the portfolio content (profile, projects, career, offer) between installations
 * as a JSON file plus the public images it references.
 *
 * Private data stays out: the CV, contact messages, comments, statistics and accounts.
 */
class PortfolioContent
{
    /**
     * Settings that must not travel with the content.
     *
     * @var list<string>
     */
    private const EXCLUDED_SETTINGS = ['cv_pdf'];

    /**
     * Collections rebuilt from scratch on import, keyed by their JSON section.
     *
     * @var array<string, class-string<Model>>
     */
    private const COLLECTIONS = [
        'experiences' => Experience::class,
        'skills' => Skill::class,
        'services' => Service::class,
        'packs' => Pack::class,
        'estimator' => EstimatorOption::class,
    ];

    public function __construct(private string $directory) {}

    public function manifestPath(): string
    {
        return $this->directory.DIRECTORY_SEPARATOR.'portfolio.json';
    }

    /**
     * Write the content and its images to the directory.
     *
     * @return array{projects: int, files: int}
     */
    public function export(): array
    {
        $settings = array_diff_key(Setting::allAsArray(), array_flip(self::EXCLUDED_SETTINGS));

        $projects = Project::query()->with('images')->orderBy('sort_order')->get()->map(fn (Project $project): array => [
            ...$project->only($project->getFillable()),
            'images' => $project->images->sortBy('sort_order')->pluck('path')->values()->all(),
        ])->all();

        $collections = [];
        foreach (self::COLLECTIONS as $key => $model) {
            $collections[$key] = $model::query()->orderBy('sort_order')->get()
                ->map(fn (Model $item): array => $item->only($item->getFillable()))
                ->all();
        }

        $files = collect($projects)
            ->flatMap(fn (array $project): array => [$project['cover_image'], ...$project['images']])
            ->push($settings['photo'] ?? null)
            ->filter()
            ->unique()
            ->values();

        $copied = 0;
        foreach ($files as $path) {
            if (Storage::disk('public')->exists($path)) {
                $target = $this->directory.DIRECTORY_SEPARATOR.'files'.DIRECTORY_SEPARATOR.$path;
                if (! is_dir(dirname($target))) {
                    mkdir(dirname($target), 0755, true);
                }
                copy(Storage::disk('public')->path($path), $target);
                $copied++;
            }
        }

        if (! is_dir($this->directory)) {
            mkdir($this->directory, 0755, true);
        }

        file_put_contents($this->manifestPath(), json_encode([
            'settings' => $settings,
            'projects' => $projects,
            ...$collections,
        ], JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)."\n");

        return ['projects' => count($projects), 'files' => $copied];
    }

    /**
     * Load the content from the directory. Projects are matched by slug; the other
     * collections are replaced entirely.
     *
     * @return array{projects: int, files: int}
     */
    public function import(): array
    {
        $data = json_decode((string) file_get_contents($this->manifestPath()), true, flags: JSON_THROW_ON_ERROR);

        $copied = 0;
        $filesRoot = $this->directory.DIRECTORY_SEPARATOR.'files';
        if (is_dir($filesRoot)) {
            $iterator = new \RecursiveIteratorIterator(new \RecursiveDirectoryIterator($filesRoot, \FilesystemIterator::SKIP_DOTS));
            foreach ($iterator as $file) {
                $relative = str_replace('\\', '/', substr($file->getPathname(), strlen($filesRoot) + 1));
                Storage::disk('public')->put($relative, file_get_contents($file->getPathname()));
                $copied++;
            }
        }

        DB::transaction(function () use ($data): void {
            Setting::putMany(array_diff_key($data['settings'] ?? [], array_flip(self::EXCLUDED_SETTINGS)));

            foreach ($data['projects'] ?? [] as $row) {
                $images = $row['images'] ?? [];
                unset($row['images']);

                $project = Project::query()->updateOrCreate(['slug' => $row['slug']], $row);
                $project->images()->delete();
                foreach ($images as $index => $path) {
                    $project->images()->create(['path' => $path, 'sort_order' => $index]);
                }
            }

            foreach (self::COLLECTIONS as $key => $model) {
                if (! array_key_exists($key, $data)) {
                    continue;
                }
                $model::query()->delete();
                foreach ($data[$key] as $row) {
                    $model::query()->create($row);
                }
            }
        });

        return ['projects' => count($data['projects'] ?? []), 'files' => $copied];
    }
}
