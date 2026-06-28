<?php

namespace App\Http\Controllers;

use App\Models\Alumno;
use App\Models\Bitacora;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\DB; // IMPORTANTE: Para transacciones rápidas

class AlumnoController extends Controller
{
    // Función auxiliar para mantener el orden consistente
    private function aplicarOrden($query) {
    return $query->orderBy('grado')
                 ->orderByRaw('CAST(cedula_alumno AS BIGINT) ASC');
}

    // 1. INDEX: Carga inicial optimizada (Solo campos necesarios para la tabla y exportación)
    public function index()
    {
        // Traemos solo las columnas que usa la app para evitar enviar datos basura
        $query = Alumno::with('representante:id_representante,nombre,apellido,cedula_representante,telefono_representante,email_representante')
            ->select(
                'id_alumno', 'nombres', 'apellidos', 'cedula_alumno', 'grado', 'promedio', 'foto', 'id_representante', 
                // Campos extra necesarios para la "Tabla Invisible" y reportes
                'email', 'telefono', 'genero', 'fecha_de_nacimiento', 'peso', 'altura', 'talla', 'direccion', 
                'etnia', 'discapacidad', 'fecha_de_ingreso', 'nacionalidad', 'estado_donde_nacio', 
                'municipio_donde_nacio', 'estado_donde_vive_actualmente', 'municipio_donde_vive_actualmente', 'parentesco'
            );
            
        return response()->json($this->aplicarOrden($query)->get());
    }

    // 2. SHOW: Carga individual rápida
    public function show($id)
    {
        $alumno = Alumno::with('representante')->find($id);
        
        if (!$alumno) {
            return response()->json(['error' => 'No encontrado'], 404);
        }

        return response()->json([$alumno]); 
    }

    // ==========================================
    // SECCIÓN DE BÚSQUEDAS (API DE RESPALDO)
    // ==========================================
    
    // Estas funciones se mantienen optimizadas por si decides usarlas, 
    // aunque la búsqueda principal la haremos en JS (Local) para velocidad extrema.

    public function search($termino)
    {
        $terminos = explode(' ', urldecode($termino));
        
        $query = Alumno::with('representante:id_representante,nombre,apellido,cedula_representante');

        foreach ($terminos as $t) {
            if (!empty($t)) {
                $query->where(function($q) use ($t) {
                    $q->where('nombres', 'ILIKE', "%$t%")
                      ->orWhere('apellidos', 'ILIKE', "%$t%")
                      ->orWhere('cedula_alumno', 'ILIKE', "%$t%");
                });
            }
        }
        
        return response()->json($this->aplicarOrden($query)->limit(100)->get());
    }

    public function searchByGrado($grado)
    {
        $gradoDecodificado = urldecode($grado);
        
        $query = Alumno::with('representante:id_representante,nombre,apellido,cedula_representante');

        if ($gradoDecodificado !== 'Todos') {
            $query->where('grado', 'ILIKE', "$gradoDecodificado%");
        }
        
        return response()->json($this->aplicarOrden($query)->get());
    }

    public function searchByEtnia($etnia)
    {
        $etniaDecodificada = urldecode($etnia);
        
        $query = Alumno::with('representante:id_representante,nombre,apellido,cedula_representante');

        if ($etniaDecodificada === 'Todos') {
             // Trae todos
        } else if ($etniaDecodificada === 'Ninguna') {
             $query->where(function($q) {
                 $q->whereNull('etnia')
                   ->orWhere('etnia', '')
                   ->orWhere('etnia', 'Ninguna');
             });
        } else {
             $query->where('etnia', 'ILIKE', "%$etniaDecodificada%");
        }
        
        return response()->json($this->aplicarOrden($query)->get());
    }

    public function searchByRepresentante($termino)
    {
        $terminoLimpio = trim(urldecode($termino));
        
        $query = Alumno::with('representante:id_representante,nombre,apellido,cedula_representante')
            ->whereHas('representante', function($q) use ($terminoLimpio) {
                $q->where('nombre', 'ILIKE', "%{$terminoLimpio}%")
                  ->orWhere('apellido', 'ILIKE', "%{$terminoLimpio}%")
                  ->orWhere('cedula_representante', 'ILIKE', "%{$terminoLimpio}%");
            });

        return response()->json($this->aplicarOrden($query)->get());
    }

    // ==========================================
    // SECCIÓN DE ESCRITURA (GUARDAR / ELIMINAR)
    // ==========================================

    // 7. GUARDAR / EDITAR
    public function store(Request $request, $id = null)
    {
        try {
            // Detectar si es edición o creación
            $idEditar = $id ?: ($request->id_alumno > 0 ? $request->id_alumno : null);

            $request->validate([
                'nombres' => 'required',
                'apellidos' => 'required',
                'cedula_alumno' => 'required',
                'id_representante' => 'required'
            ]);

            // Verificar duplicados (ignorando al actual si editamos)
            $exists = Alumno::where('cedula_alumno', $request->cedula_alumno)
                ->when($idEditar, function ($q) use ($idEditar) {
                    return $q->where('id_alumno', '!=', $idEditar);
                })->exists();

            if ($exists) {
                return response()->json(['error' => 'La cédula escolar ya pertenece a otro alumno.'], 400);
            }

            return DB::transaction(function () use ($request, $idEditar) {
                $datos = $request->except(['foto', 'id_alumno']);

                // Limpieza de datos (Nullify)
                foreach ($datos as $key => $value) {
                    if ($value === 'undefined' || $value === 'null' || (is_string($value) && trim($value) === '')) {
                        $datos[$key] = null;
                    }
                }

                // --- MANEJO DE FOTO (MODIFICADO) ---
                if ($request->hasFile('foto')) {
                    // CASO 1: USUARIO SUBE FOTO
                    $path = public_path('fotos');
                    if (!File::exists($path)) {
                        File::makeDirectory($path, 0755, true);
                    }
                    $file = $request->file('foto');
                    $nombreFoto = uniqid() . '.' . $file->getClientOriginalExtension();
                    $file->move($path, $nombreFoto);
                    $datos['foto'] = $nombreFoto;

                    // Borrar foto vieja si es edición
                    if ($idEditar) {
                        $anterior = Alumno::find($idEditar);
                        if ($anterior && $anterior->foto && $anterior->foto != 'default.png') {
                            $rutaAnterior = public_path('fotos/' . $anterior->foto);
                            if (File::exists($rutaAnterior)) File::delete($rutaAnterior);
                        }
                    }
                } elseif (!$idEditar) {
                    // CASO 2: CREANDO SIN FOTO (AQUÍ ESTÁ EL CAMBIO)
                    $nombreDefault = 'default.png';
                    $datos['foto'] = $nombreDefault;

                    // LÓGICA INTELIGENTE:
                    // Verificamos si 'default.png' ya existe en la carpeta /fotos.
                    // Si no existe, la copiamos desde la carpeta /css automáticamente.
                    $origen = public_path('css/default.png');   // La imagen original
                    $destino = public_path('fotos/default.png'); // Donde la busca el sistema

                    if (File::exists($origen) && !File::exists($destino)) {
                        File::copy($origen, $destino);
                    }
                }

                // Guardado diferenciado (Create vs Update)
                if ($idEditar) {
                    $alumno = Alumno::findOrFail($idEditar);
                    $alumno->update($datos);
                } else {
                    $alumno = Alumno::create($datos);
                }

                // Auditoría y Respuesta
                $accion = $idEditar ? 'Editar' : 'Crear';
                Bitacora::registrar($accion, 'Alumnos', "$accion alumno: {$alumno->cedula_alumno}");

                $alumno->load('representante:id_representante,nombre,apellido,cedula_representante');

                return response()->json([
                    'mensaje' => 'Operación exitosa',
                    'alumno' => $alumno
                ]);
            });

        } catch (\Throwable $th) {
            return response()->json(['error' => 'Error del servidor: ' . $th->getMessage()], 500);
        }
    }

    // 8. ELIMINAR (Transaccional)
    public function destroy($id)
    {
        return DB::transaction(function () use ($id) {
            $alumno = Alumno::find($id);
            if ($alumno) {
                $info = "{$alumno->nombres} {$alumno->apellidos} (C.I: {$alumno->cedula_alumno})";

                if ($alumno->foto && $alumno->foto != 'default.png') {
                    $ruta = public_path('fotos/' . $alumno->foto);
                    if (File::exists($ruta)) File::delete($ruta);
                }
                
                $alumno->delete();
                
                Bitacora::registrar('Eliminar', 'Alumnos', "Se eliminó el expediente de: $info");

                return response()->json(['mensaje' => 'Alumno eliminado correctamente']);
            }
            return response()->json(['error' => 'No encontrado'], 404);
        });
    }
}