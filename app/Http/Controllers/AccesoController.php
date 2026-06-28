<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use App\Models\User;
use Carbon\Carbon;

class AccesoController extends Controller
{
    /**
     * Procesa el inicio de sesión con seguridad (bloqueo) y redirección inteligente.
     */
    public function login(Request $request)
    {
        // 1. Validar formulario
        $request->validate([
            'nombre_usuario' => 'required',
            'contraseña' => 'required'
        ]);

        // 2. Buscar usuario para verificar bloqueos ANTES de intentar login
        $user = User::where('nombre_usuario', $request->nombre_usuario)->first();

        // Si el usuario no existe, error genérico
        if (!$user) {
            return back()->withErrors(['mensaje' => 'Credenciales incorrectas']);
        }

        // Verificar Bloqueo Permanente
        if ($user->bloqueo_permanente) {
            return back()->withErrors(['mensaje' => 'Usuario BLOQUEADO por seguridad. Contacte al soporte o recupere su contraseña.']);
        }

        // Verificar Bloqueo Temporal (Tiempo de espera)
        if ($user->bloqueado_hasta && Carbon::now()->lessThan($user->bloqueado_hasta)) {
            $minutos = Carbon::now()->diffInMinutes($user->bloqueado_hasta) + 1;
            return back()->withErrors(['mensaje' => "Demasiados intentos fallidos. Espere $minutos minutos."]);
        }

        // 3. INTENTO DE AUTENTICACIÓN
        if (Auth::attempt(['nombre_usuario' => $request->nombre_usuario, 'password' => $request->contraseña])) {
            
            $request->session()->regenerate();
            
            // Obtener usuario autenticado
            $user = Auth::user();
            
            // Reiniciar contadores de seguridad al entrar con éxito
            $user->update([
                'intentos_fallidos' => 0, 
                'bloqueado_hasta' => null
            ]);

            // ---------------------------------------------------------
            // REDIRECCIÓN INTELIGENTE (CORREGIDA POR NOMBRE DE ROL)
            // ---------------------------------------------------------
            // Obtenemos el nombre del rol, lo limpiamos de espacios y lo pasamos a minúsculas
            $nombreRol = $user->rol ? strtolower(trim($user->rol->nombre_rol)) : '';

            // CASO A: Roles Administrativos -> Van a Gestión de Usuarios
            if (in_array($nombreRol, ['director(a)', 'director', 'administrador', 'admin'])) {
                return redirect()->intended('/gestion-usuarios');
            }
            
            // CASO B: Roles Operativos -> Van a Alumnos
            // (Secretarias y Directivos van aquí para evitar el error 403 en gestión de usuarios)
            if (in_array($nombreRol, ['secretaria', 'directivo', 'coordinador'])) {
                return redirect()->intended('/alumnos'); 
            }

            // Fallback (Por defecto)
            return redirect()->intended('/alumnos');
        }

        // 4. MANEJO DE LOGIN FALLIDO
        $user->increment('intentos_fallidos');
        
        $mensaje = "Credenciales incorrectas.";

        // Lógica de Bloqueo Progresivo
        if ($user->intentos_fallidos >= 5) {
            // Bloqueo permanente al 5to intento
            $user->update(['bloqueo_permanente' => true, 'bloqueado_hasta' => null]);
            $mensaje = "Usuario BLOQUEADO por seguridad (5 intentos fallidos).";
        } elseif ($user->intentos_fallidos >= 3) {
            // Bloqueo temporal (15 min) al 3er intento
            $user->update(['bloqueado_hasta' => Carbon::now()->addMinutes(15)]);
            $mensaje = "Demasiados intentos. Bloqueado temporalmente por 15 minutos.";
        } else {
            $intentosRestantes = 5 - $user->intentos_fallidos;
            $mensaje .= " Intentos restantes: $intentosRestantes";
        }

        return back()->withErrors(['mensaje' => $mensaje]);
    }

    /**
     * Muestra la vista de recuperación de contraseña.
     */
    public function mostrarRecuperacion()
    {
        return view('auth.recuperar');
    }

    /**
     * Procesa el cambio de contraseña con Clave Maestra.
     */
    public function procesarRecuperacion(Request $request)
    {
        $request->validate([
            'clave_maestra' => 'required',
            'nombre_usuario' => 'required|exists:usuario,nombre_usuario', // Verifica en tabla 'usuario'
            'nueva_contraseña' => 'required|min:6'
        ]);

        // Verificar la Clave Maestra del archivo .env
        if ($request->clave_maestra !== env('CLAVE_MAESTRA_RECUPERACION')) {
            return back()->withErrors(['error_clave' => 'La clave maestra es incorrecta.']);
        }

        // Buscar usuario y actualizar
        $user = User::where('nombre_usuario', $request->nombre_usuario)->first();
        
        $user->update([
            'contraseña' => Hash::make($request->nueva_contraseña),
            // Desbloquear al usuario si estaba bloqueado
            'intentos_fallidos' => 0,
            'bloqueado_hasta' => null,
            'bloqueo_permanente' => false
        ]);

        return redirect()->route('login')->with('exito', 'Contraseña restablecida correctamente. Usuario desbloqueado.');
    }
    
    /**
     * Cierra la sesión del usuario.
     */
    public function logout(Request $request)
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();
        return redirect('/');
    }
}