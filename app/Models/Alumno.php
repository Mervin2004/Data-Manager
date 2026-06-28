<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Alumno extends Model
{
    protected $table = 'alumnos';
    protected $primaryKey = 'id_alumno';
    public $timestamps = false;
    protected $guarded = [];

    // Función para buscar al alumno por su representante
    public function representante()
    {
        return $this->belongsTo(Representante::class, 'id_representante', 'id_representante');
    }
}