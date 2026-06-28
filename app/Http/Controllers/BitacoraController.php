<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Bitacora;
use App\Models\User; // Necesario para llenar el select de usuarios
use Illuminate\Support\Facades\Auth;
use Carbon\Carbon;

class BitacoraController extends Controller
{
    // Función privada para filtrar (Reutilizable para Ver y para Imprimir)
    private function filtrarRegistros(Request $request)
    {
        $query = Bitacora::orderBy('created_at', 'desc');

        // 1. Filtro por Usuario
        if ($request->has('usuario') && $request->usuario != '') {
            $query->where('usuario', $request->usuario);
        }

        // 2. Filtro por Rango de Tiempo
        $rango = $request->get('rango', '100'); // Por defecto 100

        if ($rango == 'semana') {
            $query->where('created_at', '>=', Carbon::now()->subWeek());
        } elseif ($rango == 'todo') {
            
        } else {
            
            $query->limit(100);
        }

        return $query->get();
    }

    // VISTA PRINCIPAL
    public function index(Request $request)
    {
        $registros = $this->filtrarRegistros($request);
        
        // Obtener lista de usuarios para el select (solo nombres únicos que han hecho algo)
        // O puedes usar User::all() si quieres listar a todos los usuarios registrados.
        $usuarios = Bitacora::select('usuario')->distinct()->get();

        return view('bitacora', [
            'registros' => $registros,
            'usuarios' => $usuarios,
            'username' => Auth::user()->nombre_usuario,
            // Pasamos los filtros actuales para mantenerlos en el formulario
            'filtroUsuario' => $request->usuario,
            'filtroRango' => $request->get('rango', '100')
        ]);
    }

    // VISTA DE REPORTE (IMPRESIÓN)
    public function reporteImpreso(Request $request)
    {
        $registros = $this->filtrarRegistros($request);
        
        // Registramos en la bitácora que se generó un reporte
        Bitacora::registrar(
            "Generar Reporte", 
            "Auditoría", 
            "Se generó un reporte de seguridad. Filtro: " . ($request->rango ?? '100')
        );

        return view('reportes.auditoria_print', [
            'registros' => $registros,
            'filtroUsuario' => $request->usuario ?? 'Todos',
            'filtroRango' => $request->rango ?? '100',
            'fecha' => Carbon::now()
        ]);
    }
}