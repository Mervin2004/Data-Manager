<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\URL;
use App\Models\User;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void {}

    public function boot(): void
    {
        if ($this->app->environment('production')) {
            URL::forceScheme('https');
        }

        // AGREGAR 'exportar_reportes' A ESTA LISTA ES VITAL
        $permisos = [
            'consultar', 'crear', 'editar', 'eliminar', 'reportar',
            'gestion_usuarios', 'gestion_horarios', 
            'consultar_promedios', 'generar_reportes',
            'exportar_reportes'  // <--- ¡ESTE FALTABA EN TU ARCHIVO!
        ];

        foreach ($permisos as $permiso) {
            Gate::define($permiso, function (User $user) use ($permiso) {
                return $user->tienePermiso($permiso);
            });
        }
    }
}