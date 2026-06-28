<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Docente extends Model
{
    use HasFactory;

    // 1. Nombre de la tabla en la base de datos
    protected $table = 'docentes';

    // 2. Nombre de la llave primaria (Laravel por defecto busca 'id', así que debemos cambiarlo)
    protected $primaryKey = 'id_docente';

    // 3. Campos que permitimos guardar masivamente (Mass Assignment)
    protected $fillable = [
        'cedula',
        'nombres',
        'apellidos',
        'materias',
        'foto'
    ];

    // 4. Timestamps
    // Si tu tabla antigua NO tiene columnas 'created_at' y 'updated_at',
    // debes descomentar la siguiente línea para evitar errores:
    public $timestamps = false;
}