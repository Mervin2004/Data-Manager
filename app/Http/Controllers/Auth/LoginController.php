<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Models\Bitacora;

class LoginController extends Controller
{
    /**
     * Muestra el formulario de inicio de sesión.
     */
    public function showLoginForm()
    {
        if (Auth::check()) {
            // Si ya está logueado, enviar a alumnos
            return redirect()->route('alumnos.index');
        }

        // SOLUCIÓN AL ERROR "PÁGINA EXPIRADA":
        // Obligamos al navegador a no guardar el login en caché.
        // Así siempre genera un token @csrf nuevo y válido.
        return response()
            ->view('auth.login')
            ->header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
            ->header('Pragma', 'no-cache')
            ->header('Expires', 'Sat, 01 Jan 2000 00:00:00 GMT');
    }

    /**
     * Procesa la autenticación del usuario.
     */
    public function login(Request $request)
    {
        // 1. VALIDACIÓN
        $request->validate([
            'nombre_usuario' => ['required'],
            'contraseña' => ['required'], 
        ]);

        // 2. ADAPTACIÓN DE CREDENCIALES
        $credentials = [
            'nombre_usuario' => $request->nombre_usuario,
            'password' => $request->contraseña 
        ];

        // 3. INTENTAR LOGIN
        if (Auth::attempt($credentials)) {
            $request->session()->regenerate();

            // --- AUDITORÍA ---
            Bitacora::registrar(
                'Login Exitoso', 
                'Seguridad', 
                'El usuario inició sesión correctamente.'
            );
            // -----------------

            // SOLUCIÓN AL MENSAJE DE BIENVENIDA:
            // Agregamos ->with('bienvenida', true) para que la vista lo detecte
            return redirect()
                ->route('alumnos.index')
                ->with('bienvenida', true);
        }

        // 4. SI FALLA
        return back()->withErrors([
            'nombre_usuario' => 'Credenciales incorrectas.',
        ])->onlyInput('nombre_usuario');
    }

    /**
     * Cierra la sesión del usuario.
     */
    public function logout(Request $request)
    {
        // --- AUDITORÍA ---
        if (Auth::check()) {
            Bitacora::registrar(
                'Cierre de Sesión', 
                'Seguridad', 
                'El usuario cerró sesión manualmente.'
            );
        }
        // -----------------

        Auth::logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        // Al redirigir al login después de salir, también evitamos caché
        return redirect('/login')
            ->header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
    }

    /**
     * Ping para mantener sesión viva (JS).
     */
    public function checkSession(Request $request)
    {
        if (Auth::check()) {
            return response()->json([
                'activa' => true,
                'mensaje' => 'Sesión activa'
            ]);
        }

        return response()->json([
            'activa' => false,
            'mensaje' => 'Sesión expirada'
        ]);
    }
}