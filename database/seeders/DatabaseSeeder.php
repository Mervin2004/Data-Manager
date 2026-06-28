<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Role;
use App\Models\Permission;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run()
    {
        // 1. CREAR PERMISOS (Tabla 'permisos')
        $permisos = [
            'consultar' => 'Puede ver listados básicos',
            'crear' => 'Puede crear nuevos registros',
            'editar' => 'Puede modificar registros existentes',
            'eliminar' => 'Puede borrar registros',
            'gestion_horarios' => 'Control total de horarios y docentes',
            'consultar_promedios' => 'Acceso a estadísticas',
            'generar_reportes' => 'Descarga de PDF/Excel',
            'gestion_usuarios' => 'Administración del sistema (Solo Director)',
            'reportar' => 'Permiso general de reportes'
        ];

        foreach ($permisos as $nombre => $desc) {
            // Usamos firstOrCreate para no duplicar si ya existen
            Permission::firstOrCreate(
                ['nombre_permiso' => $nombre],
                ['descripcion' => $desc]
            );
        }

        // 2. CREAR ROLES (Tabla 'roles')
        
        // --- DIRECTOR(A) ---\n        // Este rol tendrá acceso a todo
        $rolDirector = Role::firstOrCreate(
            ['nombre_rol' => 'director(a)'],
            ['descripcion' => 'Acceso Total al Sistema']
        );

        // --- DIRECTIVO ---
        $rolDirectivo = Role::firstOrCreate(
            ['nombre_rol' => 'directivo'],
            ['descripcion' => 'Gerencia académica']
        );

        // --- SECRETARIA ---
        $rolSecretaria = Role::firstOrCreate(
            ['nombre_rol' => 'secretaria'],
            ['descripcion' => 'Apoyo administrativo']
        );

        // 3. ASIGNAR PERMISOS A ROLES (Tabla 'rol_permiso')
        
        // Director tiene TODOS los permisos
        $todosLosPermisos = Permission::all();
        $rolDirector->permisos()->sync($todosLosPermisos);

        // Directivo tiene casi todos (MENOS gestion_usuarios)
        $permisosDirectivo = Permission::where('nombre_permiso', '!=', 'gestion_usuarios')->get();
        $rolDirectivo->permisos()->sync($permisosDirectivo);

        // Secretaria tiene permisos operativos
        $permisosSecretaria = Permission::whereIn('nombre_permiso', [
            'consultar', 'crear', 'editar', 'generar_reportes', 'consultar_promedios'
        ])->get();
        $rolSecretaria->permisos()->sync($permisosSecretaria);

        $this->command->info('Roles y Permisos configurados correctamente.');

        // 4. CREAR USUARIO ADMIN (Por defecto)
        if (!User::where('nombre_usuario', 'admin')->exists()) {
            User::create([
                'nombre_usuario' => 'admin',
                'contraseña'     => Hash::make('123456'), 
                'id_rol'         => $rolDirector->id_rol 
            ]);
            $this->command->info('Usuario "admin" creado con éxito.');
        }

        // 5. CREAR USUARIO KAREN (Solicitado)
        if (!User::where('nombre_usuario', 'karen')->exists()) {
            User::create([
                'nombre_usuario' => 'karen',
                'contraseña'     => Hash::make('12345678'), // Contraseña solicitada
                'id_rol'         => $rolDirector->id_rol    // Rol de Director(a)
            ]);
            $this->command->info('Usuario "karen" creado con éxito.');
        }
    }
}