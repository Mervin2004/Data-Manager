<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up()
{
    // CAMBIO IMPORTANTE: 'usuario' en lugar de 'users'
    Schema::table('usuario', function (Blueprint $table) {
        $table->integer('intentos_fallidos')->default(0);
        $table->timestamp('bloqueado_hasta')->nullable();
        $table->boolean('bloqueo_permanente')->default(false);
    });
}

public function down()
{
    Schema::table('usuario', function (Blueprint $table) {
        $table->dropColumn(['intentos_fallidos', 'bloqueado_hasta', 'bloqueo_permanente']);
    });
}
};
