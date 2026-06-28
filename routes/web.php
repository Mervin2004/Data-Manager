<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Auth;
use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\BitacoraController;

// --- IMPORTACIONES DE CONTROLADORES API 
use App\Http\Controllers\AlumnoController;
use App\Http\Controllers\RepresentanteController;
use App\Http\Controllers\Api\DocenteController;
use App\Http\Controllers\Api\HorarioController;
use App\Http\Controllers\Api\AulaController;
use App\Http\Controllers\Api\PromedioController;
use App\Http\Controllers\ReporteFirmadoController;
use App\Http\Controllers\BackupController;

// ==========================================
// 1. RUTAS PÚBLICAS
// ==========================================
Route::get('/', function () {
    return redirect()->route('login');
});

Route::get('/login', [LoginController::class, 'showLoginForm'])->name('login');
Route::post('/login', [LoginController::class, 'login'])->name('login.post');
Route::get('/logout', [LoginController::class, 'logout'])->name('logout');

// CORRECCIÓN: Esta ruta ahora es pública y no guarda caché (soluciona error 419)
Route::get('/sesion-expirada', function () {
    
    // 1. Cerrar la sesión en el servidor (Backend)
    if (Auth::check()) {
        Auth::logout();
        request()->session()->invalidate();
        request()->session()->regenerateToken();
    }

    // 2. Mostrar la vista de aviso con cabeceras anti-caché
    return response()
        ->view('sesion_expirada')
        ->header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
        ->header('Pragma', 'no-cache')
        ->header('Expires', 'Sat, 01 Jan 2000 00:00:00 GMT');
})->name('sesion.expirada');

// ==========================================
// 2. RUTAS PROTEGIDAS (Sesión Activa)
// ==========================================
Route::middleware(['auth'])->group(function () {

    // --- UTILIDADES ---
    Route::get('/check-session', [LoginController::class, 'checkSession'])->name('session.check');
    // La ruta de 'sesion-expirada' se eliminó de aquí porque ya está arriba como pública.

    // --- VISTAS: ALUMNOS Y REPRESENTANTES ---
    Route::middleware(['can:consultar'])->group(function () {
        Route::get('/alumnos-representantes', function () {
            return view('alumnos_representantes', ['username' => Auth::user()->nombre_usuario]);
        })->name('alumnos.representantes');

        Route::get('/alumnos', function () {
            return view('alumnos', ['username' => Auth::user()->nombre_usuario]);
        })->name('alumnos.index');

        Route::get('/representantes', function () {
            return view('representantes', ['username' => Auth::user()->nombre_usuario]);
        })->name('representantes.index');
        
        // Reporte Firmado de ALUMNOS
        Route::get('/reporte/firmado/alumnos', [ReporteFirmadoController::class, 'generarReporteAlumnos'])->name('reporte.firmado');
        // Reporte Firmado de ALUMNOS Y REPRESENTANTES
    Route::get('/reporte/firmado/alumnos-representantes', [ReporteFirmadoController::class, 'generarReporteAlumnosRepresentantes'])->name('reporte.firmado.representantes');

    // Reporte Firmado de PROMEDIOS
    Route::get('/reporte/firmado/promedios', [ReporteFirmadoController::class, 'generarReportePromedios'])->name('reporte.firmado.promedios');
    });

    // --- VISTAS: GESTIÓN ACADÉMICA ---
    Route::middleware(['can:gestion_horarios'])->group(function () {
        Route::get('/horarios', function () {
            return view('horarios', ['username' => Auth::user()->nombre_usuario]);
        })->name('horarios.index');

        Route::get('/docentes', function () {
            return view('docentes', ['username' => Auth::user()->nombre_usuario]);
        })->name('docentes.index');
    });

    // --- VISTAS: PROMEDIOS ---
    Route::middleware(['can:consultar_promedios'])->group(function () {
        Route::get('/promedios', function () {
            return view('promedios', ['username' => Auth::user()->nombre_usuario]);
        })->name('promedios.index');
    });

    // --- VISTAS: GESTIÓN DE USUARIOS (ADMIN) ---
    Route::middleware(['can:gestion_usuarios'])->group(function () {
        // CRUD de Usuarios
        Route::get('/gestion-usuarios', [UserController::class, 'index'])->name('usuarios.index');
        Route::post('/usuarios', [UserController::class, 'store'])->name('usuarios.store');
        Route::put('/usuarios/{id}', [UserController::class, 'update'])->name('usuarios.update');
        Route::delete('/usuarios/{id}', [UserController::class, 'destroy'])->name('usuarios.destroy');

        // Permisos
        Route::post('/roles/{id}/permisos', [UserController::class, 'updatePermissions'])->name('roles.permisos.update');

        // Auditoría
        Route::get('/auditoria', [BitacoraController::class, 'index'])->name('bitacora.index');
        Route::get('/auditoria/reporte', [BitacoraController::class, 'reporteImpreso'])->name('bitacora.reporte');
        Route::get('/respaldo/descargar', [\App\Http\Controllers\BackupController::class, 'crearRespaldo'])->name('respaldo.crear');
        Route::post('/respaldo/restaurar', [BackupController::class, 'restaurarRespaldo'])->name('respaldo.restaurar');
    });

    // =========================================================================
    // 3. RUTAS API INTEGRADAS (Para que compartan la sesión y auditoría)
    // =========================================================================
    Route::prefix('api')->group(function () {
        
        // --- ALUMNOS ---
        Route::get('/alumnos', [AlumnoController::class, 'index']);
        Route::get('/alumnos/busqueda/{termino}', [AlumnoController::class, 'search']);
        Route::get('/alumnos/grado/{grado}', [AlumnoController::class, 'searchByGrado']);
        Route::get('/alumnos/etnia/{etnia}', [AlumnoController::class, 'searchByEtnia']);
        Route::get('/alumnos/representante/{termino}', [AlumnoController::class, 'searchByRepresentante']);
        Route::get('/alumnos/id/{id}', [AlumnoController::class, 'show']);
        
        // Escritura (Protegido por permisos)
        Route::middleware(['can:crear'])->group(function() {
            Route::post('/alumnos', [AlumnoController::class, 'store']);
            Route::post('/alumnos/{id}', [AlumnoController::class, 'store']);
        });
        Route::delete('/alumnos/{id}', [AlumnoController::class, 'destroy'])->middleware('can:eliminar');

        // --- REPRESENTANTES ---
        Route::get('/representantes', [RepresentanteController::class, 'index']);
        Route::get('/representantes/alumno/{termino}', [RepresentanteController::class, 'searchByStudent']);
        Route::get('/representantes/alumnos-asociados/{id}', [RepresentanteController::class, 'getAssociatedStudents']);
        Route::get('/representantes/id/{id}', [RepresentanteController::class, 'show']);
        Route::get('/representantes/{termino}', [RepresentanteController::class, 'search']);
        
        Route::middleware(['can:crear'])->group(function() {
            Route::post('/representantes', [RepresentanteController::class, 'store']);
            Route::post('/representantes/{id}', [RepresentanteController::class, 'store']);
        });
        Route::delete('/representantes/{id}', [RepresentanteController::class, 'destroy'])->middleware('can:eliminar');

        // --- DOCENTES (Gestión Académica) ---
        Route::get('/docentes', [DocenteController::class, 'index']); 
        Route::get('/docentes/{id}', [DocenteController::class, 'show']); 
        
        Route::middleware(['can:gestion_horarios'])->group(function() {
            Route::post('/docentes', [DocenteController::class, 'store']); 
            Route::put('/docentes/{id}', [DocenteController::class, 'update']); 
            Route::delete('/docentes/{id}', [DocenteController::class, 'destroy']); 
        });

        // --- AULAS ---
        Route::get('/aulas', [AulaController::class, 'index']); 

        // --- HORARIOS ---
        Route::get('/horarios', [HorarioController::class, 'index']);
        Route::get('/horarios/{id}', [HorarioController::class, 'show']);
        Route::post('/horarios/disponibilidad', [HorarioController::class, 'verificarDisponibilidad']); 
        
        Route::middleware(['can:gestion_horarios'])->group(function() {
            Route::post('/horarios', [HorarioController::class, 'store']); 
            Route::put('/horarios/{id}', [HorarioController::class, 'update']); 
            Route::delete('/horarios/{id}', [HorarioController::class, 'destroy']); 
        });

        // --- PROMEDIOS ---
        Route::middleware(['can:consultar_promedios'])->group(function () {
            Route::get('/promedio/general', [PromedioController::class, 'general']);
            Route::get('/promedio/anio/{anio}', [PromedioController::class, 'porAnio']);
            Route::get('/promedio/seccion/{seccion}', [PromedioController::class, 'porSeccion']);
            Route::get('/promedio/genero/{genero?}', [PromedioController::class, 'porGenero']);
        });
        // RUTA NUEVA PARA AUDITORÍA DE REPORTES
        Route::post('/auditoria/reporte', [BitacoraController::class, 'registrarReporte']);
    });

});