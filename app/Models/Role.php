<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Role extends Model
{
    protected $table = 'roles';
    protected $primaryKey = 'id_rol';
    public $timestamps = false;

    protected $fillable = ['nombre_rol', 'descripcion'];

    // Relación muchos a muchos con la tabla antigua 'permisos'
    public function permisos()
    {
        return $this->belongsToMany(
            Permission::class, 
            'rol_permiso', // Tabla intermedia antigua
            'id_rol',      // Llave foránea de este modelo
            'id_permiso'   // Llave foránea del otro modelo
        );
    }
}