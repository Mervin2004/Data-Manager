<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Representante extends Model
{
    protected $table = 'representantes';
    protected $primaryKey = 'id_representante';
    public $timestamps = false;
    protected $guarded = [];

    // --- AGREGAR ESTO SI NO LO TIENES ---
    public function alumnos()
    {
        return $this->hasMany(Alumno::class, 'id_representante', 'id_representante');
    }
}