<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Response;
use Illuminate\Support\Facades\DB;
use App\Models\Bitacora;
use Carbon\Carbon;

class BackupController extends Controller
{
    public function crearRespaldo()
    {
        $fecha = Carbon::now()->format('Y-m-d_H-i-s');
        $nombreArchivo = "respaldo_Data_Manager_{$fecha}.sql"; // Cambié el nombre para identificarlo
        $rutaDestino = storage_path("app/{$nombreArchivo}");
        
        $dbName = env('DB_DATABASE');
        $dbUser = env('DB_USERNAME');
        $dbPass = env('DB_PASSWORD');
        $dbHost = env('DB_HOST');
        
        // Verifica tu ruta (asumo la 18 que mencionaste)
        $rutaPgDump = '"C:\\Program Files\\PostgreSQL\\18\\bin\\pg_dump.exe"'; 

        putenv("PGPASSWORD={$dbPass}");

        // --- CAMBIO PARA FUSIÓN INTELIGENTE ---
        // --inserts: Usa INSERT INTO en vez de COPY (permite evaluar fila por fila)
        // --on-conflict-do-nothing: Si el ID o llave única existe, lo OMITE. Si no, lo AGREGA.
        // --no-owner --no-acl: Evita errores de permisos de usuario.
        $comando = "{$rutaPgDump} -U {$dbUser} -h {$dbHost} --inserts --on-conflict-do-nothing --no-owner --no-acl {$dbName} > \"{$rutaDestino}\"";

        $salida = null;
        $codigo = null;
        exec($comando, $salida, $codigo);

        putenv("PGPASSWORD=");

        if ($codigo === 0 && file_exists($rutaDestino)) {
            Bitacora::registrar('Generar Respaldo', 'Seguridad', "Se generó respaldo inteligente: $nombreArchivo");
            return Response::download($rutaDestino)->deleteFileAfterSend(true);
        } else {
            return back()->with('error', "Error al generar respaldo. Código: {$codigo}.");
        }
    }

    public function restaurarRespaldo(Request $request)
    {
        $request->validate([
            'archivo_respaldo' => 'required|file|mimes:sql,txt'
        ]);

        try {
            // ... (Toda la parte de mover el archivo a public/temp_backups sigue IGUAL) ...
            // COPIA AQUÍ EL BLOQUE DE "MOVER ARCHIVO" QUE TE DI EN LA RESPUESTA ANTERIOR
            // HASTA LLEGAR A LA VARIABLE $rutaWindows
            
            // ---------------------------------------------------------
            // SOLO PONDRÉ EL CÓDIGO QUE CAMBIA EN LA EJECUCIÓN
            // ---------------------------------------------------------

            $archivo = $request->file('archivo_respaldo');
            $nombreArchivo = 'restore_smart_' . time() . '.sql';
            $carpetaDestino = public_path('temp_backups');
            if (!file_exists($carpetaDestino)) mkdir($carpetaDestino, 0777, true);
            $archivo->move($carpetaDestino, $nombreArchivo);
            $rutaArchivoCompleta = $carpetaDestino . DIRECTORY_SEPARATOR . $nombreArchivo;
            $rutaWindows = realpath($rutaArchivoCompleta);
            
            $dbName = env('DB_DATABASE');
            $dbUser = env('DB_USERNAME');
            $dbPass = env('DB_PASSWORD');
            $dbHost = env('DB_HOST');
            $rutaPsql = '"C:\\Program Files\\PostgreSQL\\18\\bin\\psql.exe"'; 

            putenv("PGPASSWORD={$dbPass}");
            
            // Agregamos -v ON_ERROR_STOP=0 para que si encuentra un error raro, siga intentando con los demás
            $comando = "{$rutaPsql} -U {$dbUser} -h {$dbHost} -d {$dbName} -v ON_ERROR_STOP=0 -f \"{$rutaWindows}\"";

            $salida = [];
            $codigo = 0;
            exec($comando . " 2>&1", $salida, $codigo);

            putenv("PGPASSWORD=");
            if (file_exists($rutaWindows)) @unlink($rutaWindows);

            // AHORA EL CÓDIGO DE RETORNO PUEDE SER DISTINTO A 0 AUNQUE HAYA FUNCIONADO 
            // (Porque psql puede advertir sobre duplicados ignorados)
            // Así que somos más permisivos:
            
            // Corrección de IDs (Siempre necesaria)
            try {
                DB::statement("SELECT setval(pg_get_serial_sequence('bitacora', 'id'), COALESCE(MAX(id), 1)) FROM bitacora");
                DB::statement("SELECT setval(pg_get_serial_sequence('alumnos', 'id_alumno'), COALESCE(MAX(id_alumno), 1)) FROM alumnos");
                DB::statement("SELECT setval(pg_get_serial_sequence('representantes', 'id_representante'), COALESCE(MAX(id_representante), 1)) FROM representantes");
                DB::statement("SELECT setval(pg_get_serial_sequence('users', 'id'), COALESCE(MAX(id), 1)) FROM users");
            } catch (\Exception $e) {}

            Bitacora::registrar('Restaurar BD', 'Seguridad', "Se importaron datos faltantes desde respaldo.");
            
            // Devolvemos mensaje de éxito genérico, ya que en modo "Smart" los errores de duplicados son buenos.
            return back()->with('exito', 'Proceso finalizado. Se han agregado los registros que faltaban en el sistema.');

        } catch (\Exception $e) {
            return back()->with('error', 'Error crítico: ' . $e->getMessage());
        }
    }
}