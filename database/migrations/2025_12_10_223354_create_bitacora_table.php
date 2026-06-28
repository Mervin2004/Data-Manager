<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('bitacora', function (Blueprint $table) {
            $table->id();
            
            // ¿QUIÉN?
            $table->string('usuario')->nullable(); // Nombre del usuario o 'Sistema'
            $table->string('rol')->nullable();     // Rol que tenía en ese momento
            
            // ¿QUÉ HIZO?
            $table->string('accion');              // Ej: "Login", "Crear", "Eliminar"
            $table->string('modulo');              // Ej: "Seguridad", "Horarios"
            $table->text('detalles')->nullable();  // Ej: "Eliminó la clase de Matemáticas del Lunes"
            
            // ¿DESDE DÓNDE? (Evidencia Forense)
            $table->string('ip_address')->nullable(); // IP de la computadora
            $table->text('user_agent')->nullable();   // Navegador y Sistema Operativo
            
            // ¿CUÁNDO?
            $table->timestamps(); // created_at guarda la fecha y hora exacta
        });
    }

    public function down()
    {
        Schema::dropIfExists('bitacora');
    }
};