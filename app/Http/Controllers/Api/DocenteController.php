<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Docente;
use App\Models\Bitacora; // <--- Auditoría
use App\Models\Horario;

class DocenteController extends Controller
{
    public function index()
    {
        return Docente::orderBy('apellidos')->get();
    }

    public function show($id)
    {
        return Docente::findOrFail($id);
    }

    public function store(Request $request)
    {
        $request->validate([
            'cedula' => 'required|unique:docentes,cedula',
            'nombres' => 'required',
            'apellidos' => 'required',
            'materias' => 'required'
        ]);

        $data = $request->all();

        if ($request->hasFile('foto')) {
            $file = $request->file('foto');
            $nombreFoto = 'docente_' . time() . '.' . $file->getClientOriginalExtension();
            $file->move(public_path('fotos'), $nombreFoto);
            $data['foto'] = $nombreFoto;
        } else {
            $data['foto'] = 'default_docente.png';
        }

        $docente = Docente::create($data);

        // --- AUDITORÍA ---
        Bitacora::registrar('Crear', 'Docentes', "Se registró al docente {$docente->nombres} {$docente->apellidos} (C.I: {$docente->cedula})");

        return response()->json(['success' => true, 'message' => 'Docente creado', 'data' => $docente]);
    }

    public function update(Request $request, $id)
    {
        $docente = Docente::findOrFail($id);

        // 1. CORRECCIÓN AQUÍ: Primero Apellidos, luego Nombres
        // Para que coincida con el formato que usas ("Pérez Juan")
        $nombreAnterior = $docente->apellidos . ' ' . $docente->nombres;

        $request->validate([
            'cedula' => 'required|unique:docentes,cedula,' . $id . ',id_docente',
            'nombres' => 'required',
            'apellidos' => 'required',
        ]);

        $data = $request->all();

        // (Lógica de foto se mantiene igual...)
        if ($request->hasFile('foto')) {
            if ($docente->foto && $docente->foto != 'default_docente.png') {
                $path = public_path('fotos/' . $docente->foto);
                if (file_exists($path)) unlink($path);
            }
            $file = $request->file('foto');
            $nombreFoto = 'docente_' . time() . '.' . $file->getClientOriginalExtension();
            $file->move(public_path('fotos'), $nombreFoto);
            $data['foto'] = $nombreFoto;
        }

        // Actualizar el docente
        $docente->update($data);

        // 2. CORRECCIÓN AQUÍ TAMBIÉN: Primero Apellidos, luego Nombres
        $nombreNuevo = $request->apellidos . ' ' . $request->nombres;

        if ($nombreAnterior !== $nombreNuevo) {
            // Buscamos en horarios usando el formato correcto
            Horario::where('profesor', $nombreAnterior)
                   ->update(['profesor' => $nombreNuevo]);
        }

        // --- AUDITORÍA ---
        Bitacora::registrar('Editar', 'Docentes', "Se actualizaron datos del docente {$docente->nombres} {$docente->apellidos}");

        return response()->json(['success' => true, 'message' => 'Actualizado correctamente']);
    }

    public function destroy($id)
    {
        $docente = Docente::findOrFail($id);
        $nombre = "{$docente->nombres} {$docente->apellidos}";
        
        if ($docente->foto && $docente->foto != 'default_docente.png') {
            $path = public_path('fotos/' . $docente->foto);
            if (file_exists($path)) unlink($path);
        }

        $docente->delete();

        // --- AUDITORÍA ---
        Bitacora::registrar('Eliminar', 'Docentes', "Se eliminó al docente $nombre");

        return response()->json(['success' => true]);
    }
}