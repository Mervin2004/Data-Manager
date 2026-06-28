<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Horario extends Model
{
    use HasFactory;

    // 1. Nombre de la tabla
    protected $table = 'horarios';

    // 2. Llave primaria personalizada
    protected $primaryKey = 'id_horario';

    // 3. Campos permitidos para guardar
    protected $fillable = [
        'dia_semana',
        'hora_inicio',
        'hora_fin',
        'materia',
        'grado',
        'profesor',
        'aula',
        'periodo_academico'
    ];

    // 4. Timestamps
    // Descomenta si tu tabla no tiene created_at/updated_at
    public $timestamps = false;
}