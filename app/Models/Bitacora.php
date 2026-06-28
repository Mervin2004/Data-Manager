<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Request;

class Bitacora extends Model
{
    protected $table = 'bitacora';
    protected $fillable = ['usuario', 'rol', 'accion', 'modulo', 'detalles', 'ip_address', 'user_agent'];

    public static function registrar($accion, $modulo, $detalles = null)
    {
        $user = Auth::user();
        
        self::create([
            'usuario'    => $user->nombre_usuario,
            'rol'        => $user->rol ? $user->rol->nombre_rol : 'Sin Rol',
            'accion'     => $accion,
            'modulo'     => $modulo,
            'detalles'   => $detalles,
            'ip_address' => Request::ip(),
            'user_agent' => Request::userAgent()
        ]);
    }
}