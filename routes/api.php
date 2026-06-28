<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AlumnoController;
use App\Http\Controllers\RepresentanteController;
use App\Http\Controllers\Api\DocenteController;
use App\Http\Controllers\Api\HorarioController;
use App\Http\Controllers\Api\AulaController;
use App\Http\Controllers\Api\PromedioController;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

// ==========================================
// RUTAS PARA ALUMNOS 
// ==========================================

Route::get('/alumnos', [AlumnoController::class, 'index']);

// 2. BÚSQUEDAS ESPECÍFICAS (¡Nuevas!)
Route::get('/alumnos/busqueda/{termino}', [AlumnoController::class, 'search']); // General
Route::get('/alumnos/grado/{grado}', [AlumnoController::class, 'searchByGrado']); // Por Grado
Route::get('/alumnos/etnia/{etnia}', [AlumnoController::class, 'searchByEtnia']); // Por Etnia
Route::get('/alumnos/representante/{termino}', [AlumnoController::class, 'searchByRepresentante']); // Por nombre del Rep

// 3. Ver uno específico (Editar)
Route::get('/alumnos/id/{id}', [AlumnoController::class, 'show']);

// 4. Guardar y Eliminar
Route::post('/alumnos', [AlumnoController::class, 'store']);
Route::post('/alumnos/{id}', [AlumnoController::class, 'store']);
Route::delete('/alumnos/{id}', [AlumnoController::class, 'destroy']);


// ==========================================
// RUTAS PARA REPRESENTANTES
// ==========================================
Route::get('/representantes', [RepresentanteController::class, 'index']);
Route::get('/representantes/alumno/{termino}', [RepresentanteController::class, 'searchByStudent']);
Route::get('/representantes/alumnos-asociados/{id}', [RepresentanteController::class, 'getAssociatedStudents']);
Route::get('/representantes/id/{id}', [RepresentanteController::class, 'show']);
Route::get('/representantes/{termino}', [RepresentanteController::class, 'search']);
Route::post('/representantes', [RepresentanteController::class, 'store']);
Route::post('/representantes/{id}', [RepresentanteController::class, 'store']);
Route::delete('/representantes/{id}', [RepresentanteController::class, 'destroy']);

// --- DOCENTES ---
Route::get('/docentes', [DocenteController::class, 'index']); // Lista para el select
Route::get('/docentes/{id}', [DocenteController::class, 'show']); // Datos de un docente
Route::post('/docentes', [DocenteController::class, 'store']); // Crear
Route::put('/docentes/{id}', [DocenteController::class, 'update']); // Editar
Route::delete('/docentes/{id}', [DocenteController::class, 'destroy']); // Eliminar

// --- AULAS ---
// Si no tienes una tabla de aulas, puedes devolver un array fijo desde el controlador
Route::get('/aulas', [AulaController::class, 'index']); 

// --- HORARIOS ---
Route::get('/horarios', [HorarioController::class, 'index']); // Cargar todos
Route::get('/horarios/{id}', [HorarioController::class, 'show']);
Route::post('/horarios', [HorarioController::class, 'store']); // Guardar nuevo
Route::put('/horarios/{id}', [HorarioController::class, 'update']); // Actualizar
Route::delete('/horarios/{id}', [HorarioController::class, 'destroy']); // Eliminar
Route::post('/horarios/disponibilidad', [HorarioController::class, 'verificarDisponibilidad']); // Verificar cruces

// --- PROMEDIOS ---
Route::get('/promedio/general', [PromedioController::class, 'general']);
Route::get('/promedio/anio/{anio}', [PromedioController::class, 'porAnio']);
Route::get('/promedio/seccion/{seccion}', [PromedioController::class, 'porSeccion']);
// Maneja tanto /genero (todos) como /genero/Femenino
Route::get('/promedio/genero/{genero?}', [PromedioController::class, 'porGenero']);