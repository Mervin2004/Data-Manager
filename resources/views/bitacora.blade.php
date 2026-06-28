<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Auditoría del Sistema</title>
    <link rel="stylesheet" href="{{ asset('css/estilos2.css') }}">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
    <style>
        /* --- ESTILOS GENERALES (Sin cambios) --- */
        .tabla-auditoria { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 0.9em; }
        .tabla-auditoria th { background: #343a40; color: white; padding: 12px; text-align: left; }
        .tabla-auditoria td { border-bottom: 1px solid #ddd; padding: 10px; vertical-align: top; }
        .tabla-auditoria tr:hover { background-color: #f1f1f1; }
        
        .badge { padding: 4px 8px; border-radius: 4px; color: white; font-weight: bold; font-size: 0.8em; }
        .bg-crear { background-color: #28a745; }
        .bg-editar { background-color: #ffc107; color: black; }
        .bg-eliminar { background-color: #dc3545; }
        .bg-login { background-color: #17a2b8; }
        .bg-seguridad { background-color: #6f42c1; }
        
        .meta-info { color: #666; font-size: 0.85em; display: block; margin-top: 4px; }

        .btn-regresar {
            background-color: #6c757d;
            color: white;
            text-decoration: none;
            padding: 10px 20px;
            border-radius: 5px;
            display: inline-flex;
            align-items: center;
            gap: 8px;
            font-weight: bold;
            transition: background 0.3s;
            margin-bottom: 20px;
        }
        .btn-regresar:hover { background-color: #5a6268; }

        /* --- CORRECCIÓN FINAL DE ALINEACIÓN --- */
        .card-filtros {
            background: #fff;
            padding: 20px;
            border-radius: 8px;
            margin-bottom: 20px;
            box-shadow: 0 2px 5px rgba(0,0,0,0.05);
            border-left: 5px solid #007bff;
        }

        .form-row {
            display: flex;
            gap: 15px;
            /* Alineamos todo abajo para asegurar consistencia */
            align-items: flex-end; 
            flex-wrap: wrap;
        }

        .form-group {
            flex: 1; 
            min-width: 200px;
            /* Esto asegura que todos los contenedores se comporten igual */
            display: flex;
            flex-direction: column;
        }

        .form-group label {
            font-weight: bold;
            font-size: 0.9em;
            margin-bottom: 5px;
            color: #495057;
            /* Altura de línea fija para que el label invisible ocupe espacio real */
            line-height: 1.5; 
        }

        /* Forzamos altura idéntica para inputs y botones */
        .form-control, .btn-action {
            height: 38px !important; /* Altura estándar de Bootstrap */
            padding: 6px 12px;
            font-size: 14px;
            line-height: 1.5;
            border-radius: 4px;
            box-sizing: border-box; /* Crucial para incluir bordes en la altura */
            width: 100%;
        }

        .form-control {
            border: 1px solid #ced4da;
            background-color: #fff;
        }

        /* Contenedor específico para los botones juntos */
        .botones-group {
            display: flex;
            gap: 5px;
        }

        .btn-action {
            border: none;
            color: white;
            font-weight: bold;
            cursor: pointer;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            text-decoration: none; /* Por si acaso */
        }

        .btn-filtrar { background: #007bff; }
        .btn-reporte { background: #dc3545; }
        .btn-filtrar:hover { background: #0056b3; }
        .btn-reporte:hover { background: #c82333; }

    </style>
</head>
<body class="loggedin">
    <div id="contenedor">
        <div id="menu-lateral" class="cerrado">
            <div class="logo">
                <img src="{{ asset('css/feyalegria.png') }}" alt="Logo">
                <h2>Data Manager</h2>
            </div>
            <div class="nav-links">
                <a href="{{ route('alumnos.index') }}"><i class="fas fa-arrow-left"></i> Volver al Sistema</a>
                <a href="{{ route('usuarios.index') }}"><i class="fas fa-users-cog"></i> Gestión de Usuarios</a>
                <a href="{{ route('bitacora.index') }}" class="activo"><i class="fas fa-shield-alt"></i> Auditoría</a>
                <a href="{{ route('logout') }}"><i class="fas fa-sign-out-alt"></i> Cerrar Sesión</a>
            </div>
        </div>

        <div id="contenido-principal" class="menu-cerrado">
            <div id="cabecera">
                <h1><i class="fas fa-shield-alt"></i> Bitácora de Auditoría</h1>
                <div class="user-info"><span>Usuario: {{ $username }}</span></div>
            </div>

            <div style="padding: 20px;">
                <a href="{{ route('usuarios.index') }}" class="btn-regresar">
                    <i class="fas fa-arrow-left"></i> Regresar a Gestión de Usuarios
                </a>

                <div class="card-filtros">
                    <form action="{{ route('bitacora.index') }}" method="GET" class="form-row">
                        
                        <div class="form-group">
                            <label><i class="fas fa-user"></i> Filtrar por Usuario:</label>
                            <select name="usuario" class="form-control">
                                <option value="">-- Todos los Usuarios --</option>
                                @foreach($usuarios as $u)
                                    @if($u->usuario !== 'Invitado' && $u->usuario !== 'Invitado/Sistema') 
                                        <option value="{{ $u->usuario }}" {{ $filtroUsuario == $u->usuario ? 'selected' : '' }}>
                                            {{ $u->usuario }}
                                        </option>
                                    @endif
                                @endforeach
                            </select>
                        </div>

                        <div class="form-group">
                            <label><i class="fas fa-clock"></i> Rango de Datos:</label>
                            <select name="rango" class="form-control">
                                <option value="100" {{ $filtroRango == '100' ? 'selected' : '' }}>Últimos 100 registros</option>
                                <option value="semana" {{ $filtroRango == 'semana' ? 'selected' : '' }}>Últimos 7 Días</option>
                                <option value="todo" {{ $filtroRango == 'todo' ? 'selected' : '' }}>HISTORIAL COMPLETO (Todo)</option>
                            </select>
                        </div>

                        <div class="form-group" style="flex: 0 0 auto;"> <label>&nbsp;</label> 
                            <div class="botones-group">
                                <button type="submit" class="btn-action btn-filtrar">
                                    <i class="fas fa-search" style="margin-right: 5px;"></i> Filtrar
                                </button>

                                <button type="submit" formtarget="_blank" formaction="{{ route('bitacora.reporte') }}" class="btn-action btn-reporte">
                                    <i class="fas fa-file-pdf" style="margin-right: 5px;"></i> Generar Reporte
                                </button>
                            </div>
                        </div>

                    </form>
                </div>

                <div id="tabla" style="background: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 5px rgba(0,0,0,0.1);">
                    <h3 style="margin-bottom: 15px; color: #343a40;">
                        <i class="fas fa-history"></i> 
                        @if($filtroRango == 'todo') Historial Completo del Sistema
                        @elseif($filtroRango == 'semana') Movimientos de la Última Semana
                        @else Últimos 100 Movimientos
                        @endif
                        
                        @if($filtroUsuario)
                             - Usuario: <span style="color: #007bff;">{{ $filtroUsuario }}</span>
                        @endif
                    </h3>
                    
                    <table class="tabla-auditoria">
                        <thead>
                            <tr>
                                <th>Fecha / Hora</th>
                                <th>Usuario (Rol)</th>
                                <th>Acción</th>
                                <th>Módulo</th>
                                <th>Detalles</th>
                            </tr>
                        </thead>
                        <tbody>
                            @forelse($registros as $log)
                                <tr>
                                    <td style="width: 150px;">
                                        <strong>
                                            {{ $log->created_at->timezone('America/Caracas')->format('d/m/Y') }}
                                        </strong><br>
                                        {{ $log->created_at->timezone('America/Caracas')->format('h:i:s A') }}
                                    </td>
                                    <td>
                                        <strong>{{ $log->usuario }}</strong><br>
                                        <span style="color:#666; font-size:0.9em;">{{ $log->rol }}</span>
                                    </td>
                                    <td>
                                        @php
                                            $color = 'bg-login';
                                            if(str_contains($log->accion, 'Crear') || str_contains($log->accion, 'Generar')) $color = 'bg-crear';
                                            if(str_contains($log->accion, 'Editar') || str_contains($log->accion, 'Actualizar')) $color = 'bg-editar';
                                            if(str_contains($log->accion, 'Eliminar')) $color = 'bg-eliminar';
                                            if(str_contains($log->accion, 'Permisos') || str_contains($log->accion, 'Rol') || str_contains($log->accion, 'Bloqueo')) $color = 'bg-seguridad';
                                        @endphp
                                        <span class="badge {{ $color }}">{{ $log->accion }}</span>
                                    </td>
                                    <td>{{ $log->modulo }}</td>
                                    <td>
                                        {{ $log->detalles }}
                                        <span class="meta-info">
                                            <i class="fas fa-laptop"></i> IP: {{ $log->ip_address }}
                                        </span>
                                    </td>
                                </tr>
                            @empty
                                <tr>
                                    <td colspan="5" style="text-align: center; padding: 30px; color: #666;">
                                        <i class="fas fa-info-circle" style="font-size: 2em; margin-bottom: 10px;"></i><br>
                                        No se encontraron registros con los filtros seleccionados.
                                    </td>
                                </tr>
                            @endforelse
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>
</body>
</html>