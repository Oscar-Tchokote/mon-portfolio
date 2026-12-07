<?php

use App\Models\User;
use App\Support\PortfolioContent;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Str;

Artisan::command('portfolio:admin {email} {--name=Administrateur} {--password=}', function (string $email) {
    $password = $this->option('password') ?: Str::password(16, symbols: false);

    $user = User::query()->firstOrNew(['email' => $email]);
    $user->name = $user->name ?: $this->option('name');
    $user->password = $password;
    $user->forceFill(['is_admin' => true, 'email_verified_at' => $user->email_verified_at ?? now()])->save();

    $this->info("Admin prêt : {$email}");
    if (! $this->option('password')) {
        $this->warn("Mot de passe : {$password}");
    }
})->purpose('Créer un compte admin ou réinitialiser son mot de passe');

Artisan::command('portfolio:export', function () {
    $result = (new PortfolioContent(database_path('content')))->export();

    $this->info("Contenu exporté : {$result['projects']} projet(s), {$result['files']} image(s) → database/content");
    $this->line('Le CV, les messages, les commentaires et les statistiques ne sont pas exportés.');
})->purpose('Exporter le contenu du portfolio (profil, projets, parcours, offre) avec ses images');

Artisan::command('portfolio:import {--force : Ne pas demander de confirmation}', function () {
    $content = new PortfolioContent(database_path('content'));

    if (! file_exists($content->manifestPath())) {
        $this->error('Aucun export trouvé : lancez d\'abord php artisan portfolio:export.');

        return 1;
    }

    if (! $this->option('force') && ! $this->confirm('Le parcours, les compétences, les services, les packs et l\'estimateur seront remplacés. Continuer ?')) {
        return 1;
    }

    $result = $content->import();
    $this->info("Contenu importé : {$result['projects']} projet(s), {$result['files']} image(s).");
    $this->line('Pensez à envoyer votre CV depuis Admin → Profil & site.');

    return 0;
})->purpose('Importer le contenu du portfolio exporté dans database/content');
