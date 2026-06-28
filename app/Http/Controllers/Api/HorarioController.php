<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Horario;
use App\Models\Bitacora; // <--- Auditoría
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;

class HorarioController extends Controller
{
    public function index()
    {
        return Horario::all();
    }

    public function show($id)
    {
        return Horario::find($id);
    }

    public function store(Request $request)
    {
        return $this->guardarOActualizar($request);
    }

    public function update(Request $request, $id)
    {
        return $this->guardarOActualizar($request, $id);
    }

    private function guardarOActualizar(Request $request, $id = null)
    {
        try {
            $validator = Validator::make($request->all(), [
                'profesor' => 'required',
                'materia' => 'required',
                'grado' => 'required',
                'dia_semana' => 'required',
                'hora_inicio' => 'required',
                'hora_fin' => 'required',
                'aula' => 'required',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'error' => 'Datos incompletos: ' . implode(', ', $validator->errors()->all())
                ], 400);
            }

            // Verificamos disponibilidad antes de guardar
            $disponibilidad = $this->checkAvailability($request, $id ?? -1);
            
            if (!$disponibilidad['disponible']) {
                // Tomamos el primer conflicto para el mensaje de error general
                $primerConflicto = $disponibilidad['conflictos'][0];
                return response()->json([
                    // Usamos strip_tags() para limpiar las etiquetas HTML del mensaje general
                    'error' => 'Conflicto: ' . strip_tags($primerConflicto['motivo_html']),
                    'conflictos' => $disponibilidad['conflictos']
                ], 400);
            }

            if ($id) {
                // ACTUALIZAR
                $horario = Horario::findOrFail($id);
                $horario->update($request->all());

                // Auditoría...
                Bitacora::registrar('Editar', 'Horarios', "Se modificó clase de {$request->materia}...");

                // IMPORTANTE: Devolvemos el objeto actualizado ('data' => $horario)
                // para que el JS actualice la tabla sin recargar.
                return response()->json(['success' => true, 'data' => $horario, 'mensaje' => 'Actualizado']);
            } else {
                // CREAR
                $horario = Horario::create($request->all());

                // Auditoría...
                Bitacora::registrar('Crear', 'Horarios', "Se agregó clase de {$request->materia}...");

                return response()->json(['success' => true, 'data' => $horario]);
            }

        } catch (\Exception $e) {
            Log::error('Error en Horarios: ' . $e->getMessage());
            return response()->json(['error' => 'Error del servidor: ' . $e->getMessage()], 500);
        }
    }

    public function destroy($id)
    {
        try {
            $horario = Horario::find($id);
            if ($horario) {
                $detalle = "{$horario->materia} ({$horario->grado}) - {$horario->dia_semana}";
                $horario->delete();

                // --- AUDITORÍA ---
                Bitacora::registrar('Eliminar', 'Horarios', "Se eliminó la clase: $detalle");
            }
            
            return response()->json(['success' => true]);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    // --- MÉTODO OPTIMIZADO PARA LA VERIFICACIÓN EN TIEMPO REAL ---
    public function verificarDisponibilidad(Request $request)
    {
        // Validación rápida: si faltan datos esenciales, no consultamos la BD
        if (!$request->dia_semana || !$request->hora_inicio || !$request->hora_fin) {
            return response()->json(['disponible' => true, 'mensaje' => 'Esperando datos...']);
        }
        
        $res = $this->checkAvailability($request, $request->input('id_horario', -1));
        return response()->json($res);
    }

    // --- LÓGICA CENTRAL DE DISPONIBILIDAD (OPTIMIZADA) ---
    private function checkAvailability($request, $ignoreId = -1)
    {
        $dia = $request->dia_semana;
        $inicio = $request->hora_inicio;
        $fin = $request->hora_fin;
        
        // Optimizamos la consulta seleccionando solo lo necesario para validar
        $conflictos = Horario::select('id_horario', 'profesor', 'aula', 'grado', 'materia', 'hora_inicio', 'hora_fin')
            ->where('dia_semana', $dia)
            ->where('id_horario', '!=', $ignoreId)
            // 1. Lógica de solapamiento de tiempo (Time Overlap)
            ->where(function ($query) use ($inicio, $fin) {
                $query->where('hora_inicio', '<', $fin)
                      ->where('hora_fin', '>', $inicio);
            })
            // 2. Verificamos las 3 dimensiones del conflicto (Profesor, Aula, Grado)
            ->where(function ($query) use ($request) {
                $query->where('profesor', $request->profesor)
                      ->orWhere('aula', $request->aula)
                      ->orWhere('grado', $request->grado);
            })
            ->get();

        if ($conflictos->isEmpty()) {
            return ['disponible' => true];
        }

        // Procesamos los conflictos con lenguaje profesional y preciso
        $detalles = $conflictos->map(function($c) use ($request) {
            $motivos = [];
            
            // 1. Conflicto de Grupo/Grado (Los estudiantes ya están en clase)
            if ($c->grado === $request->grado) {
                $motivos[] = "<strong>Cruce Académico:</strong> La sección {$c->grado} ya cursa la materia '{$c->materia}' en este bloque.";
            }
            
            // 2. Conflicto de Docente (El profesor no puede estar en dos lados)
            if ($c->profesor === $request->profesor) {
                $motivos[] = "<strong>Docente No Disponible:</strong> El profesor ya se encuentra asignado al aula {$c->aula}.";
            }
            
            // 3. Conflicto de Espacio Físico (El aula ya tiene otra clase)
            // Nota: Verificamos que no sea el mismo grado para no redundar el mensaje
            if ($c->aula === $request->aula && $c->grado !== $request->grado) {
                $motivos[] = "<strong>Aula Ocupada:</strong> El espacio {$c->aula} está reservado por la sección {$c->grado}.";
            }
            
            return [
                'motivo_html' => implode('<br>', $motivos), // Usamos HTML para saltos de línea limpios
                'materia' => $c->materia,
                'grado' => $c->grado,
                'profesor' => $c->profesor,
                'horario' => substr($c->hora_inicio, 0, 5) . ' - ' . substr($c->hora_fin, 0, 5)
            ];
        });

        return [
            'disponible' => false,
            'conflictos' => $detalles
        ];
    }
}