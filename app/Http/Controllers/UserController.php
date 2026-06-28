<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\User;
use App\Models\Role;
use App\Models\Permission;
use App\Models\Bitacora;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Auth;

class UserController extends Controller
{
    public function index()
    {
        $usuarios = User::with('rol')
            ->orderByRaw('CASE WHEN id = ? THEN 0 ELSE 1 END', [Auth::id()])
            ->get();
        
        $roles = Role::with('permisos')->orderBy('id_rol')->get();
        $permisos = Permission::orderBy('id_permiso')->get();

        return view('gestion_usuarios', compact('usuarios', 'roles', 'permisos'));
    }

    public function store(Request $request)
    {
        $request->validate([
            'nombre_usuario' => 'required|unique:usuario,nombre_usuario|min:3',
            'contraseña' => 'required|min:6',
            'id_rol' => 'required|exists:roles,id_rol'
        ]);

        $rol = Role::find($request->id_rol);

        User::create([
            'nombre_usuario' => $request->nombre_usuario,
            'contraseña' => Hash::make($request->contraseña),
            'id_rol' => $request->id_rol
        ]);

        Bitacora::registrar('Crear Usuario', 'Usuarios', "Se creó el usuario '{$request->nombre_usuario}' con rol {$rol->nombre_rol}");

        return redirect()->route('usuarios.index', ['accion' => 'usuario_creado']);
    }

    public function update(Request $request, $id)
    {
        $user = User::findOrFail($id);
        $rolAnterior = $user->rol ? $user->rol->nombre_rol : 'Sin Rol';

        // Lógica simplificada: Solo actualizamos tu tabla 'usuario'
        $data = [];
        if ($request->has('cambiar_rol')) {
            $data['id_rol'] = $request->nuevo_rol;
        } else {
            $request->validate([
                'nombre_usuario' => 'required|min:3|unique:usuario,nombre_usuario,'.$id,
                'id_rol' => 'required|exists:roles,id_rol'
            ]);
            $data['nombre_usuario'] = $request->nombre_usuario;
            $data['id_rol'] = $request->id_rol;
            
            if ($request->filled('contraseña')) {
                $data['contraseña'] = Hash::make($request->contraseña);
            }
        }

        $user->update($data);
        $user->refresh(); // Recargamos para auditoría

        // Auditoría
        $rolNuevo = $user->rol->nombre_rol;
        Bitacora::registrar('Editar Usuario', 'Usuarios', "Usuario: {$user->nombre_usuario}. Rol pasó de $rolAnterior a $rolNuevo");

        return redirect()->route('usuarios.index', ['accion' => 'usuario_editado']);
    }

    public function destroy($id)
    {
        if ($id == Auth::id()) return back()->with('error', 'No puedes auto-eliminarte.');
        $u = User::find($id);
        $nombre = $u->nombre_usuario;
        $u->delete();
        Bitacora::registrar('Eliminar Usuario', 'Usuarios', "Se eliminó a: $nombre");
        return redirect()->route('usuarios.index');
    }

    public function updatePermissions(Request $request, $id_rol)
    {
        // SOLO TOCAMOS TUS TABLAS VIEJAS
        $rol = Role::findOrFail($id_rol);
        $rol->permisos()->sync($request->input('permisos', []));

        Bitacora::registrar('Permisos', 'Usuarios', "Permisos actualizados para rol: {$rol->nombre_rol}");
        return redirect()->route('usuarios.index', ['accion' => 'permisos_actualizados']);
    }
}