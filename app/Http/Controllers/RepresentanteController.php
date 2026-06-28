<?php

namespace App\Http\Controllers;

use App\Models\Representante;
use App\Models\Alumno;
use App\Models\Bitacora; // <--- Auditoría
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;

class RepresentanteController extends Controller
{
    public function index()
    {
        return response()->json(
            Representante::with('alumnos:id_alumno,id_representante,nombres,apellidos,cedula_alumno,grado') 
            ->orderBy('nombre')
            ->get()
        );
    }

    public function show($id)
    {
        // Mantenemos esto como respaldo
        return response()->json(Representante::where('id_representante', $id)->get());
    }

    // Las funciones de search y searchByStudent quedan como respaldo API, 
    // pero el frontend usará filtrado local.
    public function search($termino)
    {
        $terminos = explode(' ', urldecode($termino));
        $query = Representante::query();

        foreach ($terminos as $t) {
            if (!empty($t)) {
                $query->where(function($q) use ($t) {
                    $q->where('nombre', 'ILIKE', "%$t%")
                      ->orWhere('apellido', 'ILIKE', "%$t%")
                      ->orWhere('cedula_representante', 'ILIKE', "%$t%");
                });
            }
        }
        return response()->json($query->orderBy('nombre')->get());
    }

    public function searchByStudent($termino)
    {
        $terminos = explode(' ', urldecode($termino));
        
        $representantes = Representante::whereHas('alumnos', function($q) use ($terminos) {
            foreach ($terminos as $t) {
                if (!empty($t)) {
                    $q->where(function($query) use ($t) {
                        $query->where('nombres', 'ILIKE', "%$t%")
                              ->orWhere('apellidos', 'ILIKE', "%$t%")
                              ->orWhere('cedula_alumno', 'ILIKE', "%$t%");
                    });
                }
            }
        })->withCount('alumnos')->get();

        return response()->json($representantes);
    }

    public function getAssociatedStudents($id)
    {
        $alumnos = Alumno::where('id_representante', $id)
            ->select('id_alumno', 'nombres', 'apellidos', 'cedula_alumno', 'grado')
            ->orderBy('grado')
            ->orderBy('nombres')
            ->get();
            
        return response()->json($alumnos);
    }

    public function store(Request $request, $id = null)
    {
        $idEditar = $id;
        
        if (!$idEditar && $request->has('id_representante')) {
            $val = intval($request->input('id_representante'));
            if ($val > 0) $idEditar = $val;
        }

        $request->validate([
            'cedula_representante' => 'required',
            'nombre' => 'required',
            'apellido' => 'required'
        ]);

        $query = Representante::where('cedula_representante', $request->cedula_representante);
        if ($idEditar) {
            $query->where('id_representante', '!=', $idEditar);
        }

        if ($query->exists()) {
            return response()->json(['error' => 'La cédula ya pertenece a otro representante.'], 400);
        }

        $datos = $request->except(['foto_representante', 'id_representante']);

        if ($request->hasFile('foto_representante')) {
            $file = $request->file('foto_representante');
            $nombreFoto = uniqid() . '.' . $file->getClientOriginalExtension();
            $file->move(public_path('fotos'), $nombreFoto);
            $datos['foto_representante'] = $nombreFoto;

            if ($idEditar) {
                $anterior = Representante::find($idEditar);
                if ($anterior && $anterior->foto_representante != 'default.png') {
                    $rutaVieja = public_path('fotos/' . $anterior->foto_representante);
                    if (File::exists($rutaVieja)) File::delete($rutaVieja);
                }
            }
        } elseif (!$idEditar) {
            $datos['foto_representante'] = 'default.png';
        }

        $representante = null;

        if ($idEditar) {
            // EDITAR
            $representante = Representante::find($idEditar);
            if (!$representante) return response()->json(['error' => 'Representante no encontrado'], 404);
            $representante->update($datos);

            Bitacora::registrar('Editar', 'Representantes', "Actualización: {$representante->nombre} (C.I: {$representante->cedula_representante})");
        } else {
            // CREAR
            $representante = Representante::create($datos);
            Bitacora::registrar('Crear', 'Representantes', "Nuevo: {$representante->nombre} {$representante->apellido}");
        }

        // --- CLAVE PARA VELOCIDAD ---
        // Devolvemos el representante actualizado con sus alumnos (vacío si es nuevo)
        $representante->load('alumnos:id_alumno,id_representante,nombres,apellidos,cedula_alumno');

        return response()->json([
            'mensaje' => 'Operación exitosa',
            'representante' => $representante
        ]);
    }

    public function destroy($id)
    {
        $tieneAlumnos = Alumno::where('id_representante', $id)->exists();
        
        if ($tieneAlumnos) {
            return response()->json([
                'error' => 'No se puede eliminar el representante porque tiene alumnos asociados'
            ], 400);
        }

        $representante = Representante::find($id);
        if ($representante) {
            $infoRep = "{$representante->nombre} {$representante->apellido}";

            if ($representante->foto_representante != 'default.png') {
                $path = public_path('fotos/' . $representante->foto_representante);
                if (File::exists($path)) File::delete($path);
            }
            
            $representante->delete();
            Bitacora::registrar('Eliminar', 'Representantes', "Se eliminó a: $infoRep");

            return response()->json(['mensaje' => 'Eliminado correctamente']);
        }
        
        return response()->json(['error' => 'No encontrado'], 404);
    }

    
}