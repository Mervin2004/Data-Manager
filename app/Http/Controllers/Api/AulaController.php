<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
// use App\Models\Aula; // Descomenta si creas el modelo

class AulaController extends Controller
{
    public function index()
    {
        // OPCIÓN A: Si tienes tabla en BD
        // return Aula::all();

        // OPCIÓN B: Lista estática (Recomendada para empezar rápido)
        return response()->json([
            "Aula 1", "Aula 2", "Aula 3", "Aula 4", "Aula 5", "Aula 6", "Aula 7", "Aula 8",
            "Aula 9", "Aula 10", "Aula 11", "Aula 12", "Aula 13", "Aula 14", "Aula 15", "Aula 16",
            "Taller de Electricidad 1", "Taller de Electricidad 2", "Taller de Electricidad 3", 
            "Cancha", "Telemática 1", "Telemática 2", "Biblioteca"
        ]);
    }
}