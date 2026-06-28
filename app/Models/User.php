<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use App\Models\Permission;

class User extends Authenticatable
{
    use Notifiable; 

    protected $table = 'usuario'; 
    protected $primaryKey = 'id';
    public $timestamps = false;

    protected $fillable = ['nombre_usuario', 'contraseña', 'id_rol'];
    protected $hidden = ['contraseña', 'remember_token'];

    public function getAuthPasswordName()
    {
        return 'contraseña';
    }

    // Relación con tu tabla 'roles' original
    public function rol()
    {
        return $this->belongsTo(Role::class, 'id_rol', 'id_rol');
    }

    /**
     * FUNCIÓN CLAVE: Verifica los permisos manualmente en tus tablas antiguas.
     */
    public function tienePermiso($permisoRequerido)
    {
        // 1. Si no tiene rol asignado, bloquear
        if (!$this->rol) return false;

        // 2. Normalizamos el nombre del rol (minusculas y sin espacios extra)
        $nombreRol = strtolower(trim($this->rol->nombre_rol));

        // 3. ACCESO TOTAL para Director(a), Director o Admin
        // Esto permite que estos roles entren SIEMPRE, sin revisar la tabla de permisos
        if (in_array($nombreRol, ['director(a)', 'director', 'administrador', 'admin'])) {
            return true;
        }

        // 4. BÚSQUEDA ROBUSTA EN LA TABLA DE PERMISOS
        // Convertimos el permiso que pide el sistema a minúsculas
        $permisoBuscado = strtolower(trim($permisoRequerido));

        foreach ($this->rol->permisos as $permiso) {
            // Convertimos el permiso de la Base de Datos a minúsculas para comparar
            $permisoDB = strtolower(trim($permiso->nombre_permiso));
            
            if ($permisoDB === $permisoBuscado) {
                return true;
            }
        }

        return false;
    }
}