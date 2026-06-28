<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Alumno; // Asegúrate de tener este modelo
use Illuminate\Support\Facades\DB;

class PromedioController extends Controller
{
    // 1. Promedio General de toda la institución
    public function general()
    {
        $promedio = Alumno::avg('promedio');
        $cantidad = Alumno::count();

        return response()->json([
            'promedio_general' => round($promedio, 2),
            'cantidad_alumnos' => $cantidad
        ]);
    }

    // 2. Promedio por Año (1ro, 2do, etc.)
    public function porAnio($anio)
    {
        // Buscamos alumnos cuyo campo 'grado' empiece con el año (ej: "1ro A" empieza con "1ro")
        $query = Alumno::where('grado', 'LIKE', "$anio%");
        
        $promedio = $query->avg('promedio');
        $cantidad = $query->count();

        return response()->json([
            'promedio_anio' => round($promedio, 2),
            'cantidad_alumnos' => $cantidad
        ]);
    }

    // 3. Promedio por Sección exacta (ej: "1ro A")
    public function porSeccion($seccion)
    {
        $query = Alumno::where('grado', $seccion);
        
        $promedio = $query->avg('promedio');
        $cantidad = $query->count();

        return response()->json([
            'promedio_seccion' => round($promedio, 2),
            'cantidad_alumnos' => $cantidad
        ]);
    }

    // 4. Promedio por Género (Todos o Específico)
    public function porGenero($genero = null)
    {
        // Caso A: Devolver lista comparativa de todos los géneros
        if (!$genero || $genero === 'Todos') {
            $datos = Alumno::select('genero', DB::raw('AVG(promedio) as promedio'), DB::raw('COUNT(*) as cantidad_alumnos'))
                ->groupBy('genero')
                ->get();
            
            return response()->json($datos);
        }

        // Caso B: Un género específico
        $query = Alumno::where('genero', $genero);
        $promedio = $query->avg('promedio');
        $cantidad = $query->count();

        return response()->json([
            'promedio_genero' => round($promedio, 2),
            'cantidad_alumnos' => $cantidad
        ]);
    }
}