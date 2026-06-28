<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        // 1. Borrar tablas intermedias (Relaciones)
        Schema::dropIfExists('sys_role_has_permissions');
        Schema::dropIfExists('sys_model_has_roles');
        Schema::dropIfExists('sys_model_has_permissions');

        // 2. Borrar tablas principales (Catálogos)
        Schema::dropIfExists('sys_roles');
        Schema::dropIfExists('sys_permissions');
        
        // 3. Por si acaso se creó alguna con el nombre por defecto (sin sys_)
        Schema::dropIfExists('role_has_permissions');
        Schema::dropIfExists('model_has_roles');
        Schema::dropIfExists('model_has_permissions');
        // No borramos 'roles' ni 'permisos' porque esas SON LAS TUYAS.
    }

    public function down()
    {
        // No ponemos nada aquí porque no queremos recuperar estas tablas basura.
    }
};