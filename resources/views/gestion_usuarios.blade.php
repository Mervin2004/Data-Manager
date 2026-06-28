<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Gestión de Usuarios - Fe y Alegría</title>
    <link rel="stylesheet" href="{{ asset('css/estilos1.css') }}">
    <link rel="stylesheet" href="{{ asset('css/estilos_admin.css') }}">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.1.1/css/all.min.css">
    <link rel="icon" href="{{ asset('css/feyalegria.ico') }}">
    <script>
        var phpLoggedIn = {{ Auth::check() ? 'true' : 'false' }};
    </script>
    <style>
        /* Estilos inline para el botón de auditoría para asegurar visualización */
        .btn-auditoria {
            background-color: #5a6268;
            color: white !important;
            display: inline-flex;
            align-items: center;
            gap: 8px;
            padding: 10px 20px;
            text-decoration: none;
            border-radius: 5px;
            font-weight: bold;
            transition: background 0.3s;
            border: none;
            cursor: pointer;
        }
        .btn-auditoria:hover {
            background-color: #424649;
        }
        .barra-superior {
            display: flex;
            justify-content: flex-end;
            margin-bottom: 15px;
            padding: 0 5px;
        }
    </style>
</head>

<body class='loggedin'>
<div id="contenedor">
    <div id="menu-lateral" class="cerrado">
        <div class="logo">
            <img src="{{ asset('css/feyalegria.png') }}" alt="Fe y Alegría">
            <h2>E. T. Lcdo. César David Rincón</h2>
        </div>
        <div class="nav-links">
            @can('consultar')
                <a href="{{ url('/alumnos-representantes') }}"><i class="fas fa-users"></i> Alumnos y Representantes</a>
                <a href="{{ url('/alumnos') }}"><i class="fas fa-user-graduate"></i> Alumnos</a>
                <a href="{{ url('/representantes') }}"><i class="fas fa-user-friends"></i> Representantes</a>
            @endcan

            @can('gestion_horarios')
                <a href="{{ url('/horarios') }}"><i class="fas fa-clock"></i> Horarios Académicos</a>
                <a href="{{ url('/docentes') }}"><i class="fas fa-chalkboard-teacher"></i> Gestión de Docentes</a>
            @endcan

            @can('consultar_promedios')
                <a href="{{ url('/promedios') }}"><i class="fas fa-chart-line"></i> Ver Promedios</a>
            @endcan
            
            @can('gestion_usuarios')
                <a href="{{ url('/gestion-usuarios') }}" class="activo">
                    <i class="fas fa-users-cog"></i> Gestión de Usuarios
                </a>
            @endcan
            
            <a href="{{ asset('recursos/documentos/manual de usuario 09-05-2025.pdf') }}" target="_blank">
                <i class="fas fa-question-circle"></i> Ayuda
            </a>
            <a href="{{ route('logout') }}"><i class="fas fa-sign-out-alt"></i> Cerrar Sesión</a>
        </div>
    </div>

    <button id="btn-menu"><i class="fas fa-bars"></i></button>

    <div id="contenido-principal" class="menu-cerrado">
        <div id="cabecera">
            <h1><i class="fas fa-users-cog"></i> Gestión de Usuarios y Permisos</h1>
            <div class="user-info">
                <span>Bienvenido, {{ Auth::user()->nombre_usuario }}</span>
            </div>
        </div>

        @if($errors->any())
            <div class="alert alert-danger">
                <ul>
                    @foreach($errors->all() as $error)
                        <li>{{ $error }}</li>
                    @endforeach
                </ul>
            </div>
        @endif
        
        @if(session('error'))
            <div class="alert alert-danger">{{ session('error') }}</div>
        @endif

<div class="panel-acciones">
    
    <div class="accion-card card-auditoria">
        <h3><i class="fas fa-shield-alt"></i> Auditoría</h3>
        <p class="accion-desc">
            Consulta el historial de movimientos, accesos y cambios realizados por los usuarios en el sistema.
        </p>
        <a href="{{ route('bitacora.index') }}" class="boton btn-auditoria btn-full">
            <i class="fas fa-eye"></i> Ver Bitácora
        </a>
    </div>

    <div class="accion-card card-backup">
        <h3><i class="fas fa-database"></i> Crear Respaldo</h3>
        <p class="accion-desc">
            Genera y descarga una copia de seguridad completa (SQL) de la base de datos actual.
        </p>
        <a href="{{ route('respaldo.crear') }}" class="boton btn-full" style="background-color: #28a745;">
            <i class="fas fa-download"></i> Descargar Copia
        </a>
    </div>

    <div class="accion-card card-restore" style="border-left-color: #17a2b8;">
        <h3 style="color: #117a8b;"><i class="fas fa-magic"></i> Restaurar Datos</h3>
        <p class="accion-desc">
            Sube un respaldo para recuperar datos perdidos.
            <strong>El sistema comparará los archivos:</strong>
            <ul style="font-size: 0.8rem; margin-top: 5px; padding-left: 20px;">
                <li>Si el dato ya existe (ej. Alumno o Usuario), se mantiene el actual.</li>
                <li>Si el dato falta en el sistema, se agrega automáticamente.</li>
            </ul>
        </p>
        
        <form action="{{ route('respaldo.restaurar') }}" method="POST" enctype="multipart/form-data">
            @csrf
            <input type="file" name="archivo_respaldo" accept=".sql" required class="input-file-custom">
            <button type="submit" class="boton btn-full" style="background-color: #17a2b8;">
                <i class="fas fa-sync-alt"></i> Importar Datos Faltantes
            </button>
        </form>
    </div>

</div>

        <div id="tabla">
            <div class="tabs">
                <div class="tab active" onclick="openTab(event, 'usuarios')"><i class="fas fa-users"></i> Usuarios</div>
                <div class="tab" onclick="openTab(event, 'roles')"><i class="fas fa-user-tag"></i> Roles y Permisos</div>
                <div class="tab" onclick="openTab(event, 'nuevo')"><i class="fas fa-user-plus"></i> Nuevo Usuario</div>
            </div>
            
            <div id="usuarios" class="tab-content active">
                <h2><i class="fas fa-users"></i> Lista de Usuarios</h2>
                
                @if($usuarios->isEmpty())
                    <div class="alert alert-info">No hay usuarios registrados.</div>
                @else
                    <div class="table-responsive">
                        <table>
                            <thead>
                                <tr>
                                    <th width="250">Nombre de Usuario</th>
                                    <th width="150">Rol Actual</th>
                                    <th width="300">Cambiar Rol</th>
                                    <th width="200">Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                @foreach($usuarios as $usuario)
                                <tr data-id="{{ $usuario->id }}">
                                    <td>
                                        <div class="usuario-info">
                                            <i class="fas fa-user"></i>
                                            {{ $usuario->nombre_usuario }}
                                            @if($usuario->id == Auth::id())
                                                <span class="usuario-actual">(Tú)</span>
                                            @endif
                                        </div>
                                    </td>
                                    <td><span class="badge-rol">{{ $usuario->rol->nombre_rol }}</span></td>
                                    <td>
                                        <form method="POST" action="{{ route('usuarios.update', $usuario->id) }}" class="form-inline">
                                            @csrf
                                            @method('PUT')
                                            <input type="hidden" name="cambiar_rol" value="1">
                                            
                                            <select name="nuevo_rol" class="select-rol" required>
                                                @foreach($roles as $rol)
                                                    <option value="{{ $rol->id_rol }}" {{ $rol->id_rol == $usuario->id_rol ? 'selected' : '' }}>
                                                        {{ $rol->nombre_rol }}
                                                    </option>
                                                @endforeach
                                            </select>
                                            <button type="submit" class="btn btn-info btn-sm"><i class="fas fa-sync-alt"></i> Actualizar</button>
                                        </form>
                                    </td>
                                    <td>
                                        <div class="table-actions">
                                            <div class="acciones-container">
                                                <button onclick="abrirModalEdicion({{ $usuario->id }}, '{{ $usuario->nombre_usuario }}', {{ $usuario->id_rol }})" class="btn btn-warning btn-sm"><i class="fas fa-edit"></i> Editar</button>
                                                
                                                @if($usuario->id != Auth::id())
                                                    <button type="button" class="btn btn-danger btn-sm" onclick="confirmarEliminacion({{ $usuario->id }}, '{{ $usuario->nombre_usuario }}')"><i class="fas fa-trash-alt"></i> Eliminar</button>
                                                    
                                                    <form id="formEliminar{{ $usuario->id }}" method="POST" action="{{ route('usuarios.destroy', $usuario->id) }}" style="display: none;">
                                                        @csrf
                                                        @method('DELETE')
                                                    </form>
                                                @else
                                                    <span class="text-muted">(Usuario actual)</span>
                                                @endif
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                                @endforeach
                            </tbody>
                        </table>
                    </div>
                @endif
            </div>
            
            <div id="roles" class="tab-content">
                <h2><i class="fas fa-user-tag"></i> Configuración de Roles y Permisos</h2>
                
                @foreach($roles as $rol)
                <div class="rol-container">
                    <h3><i class="fas fa-shield-alt"></i> Permisos para: {{ $rol->nombre_rol }}</h3>
                    
                    <form method="POST" action="{{ route('roles.permisos.update', $rol->id_rol) }}">
                        @csrf
                        
                        <div class="permisos-container">
                            @php 
                                // Definimos los permisos que no se pueden quitar
                                $permisos_bloqueados = ['consultar', 'crear', 'editar', 'eliminar', 'reportar'];
                                $es_director = (strtolower($rol->nombre_rol) === 'director(a)');
                            @endphp
                            
                            @foreach($permisos as $permiso)
                                @php
                                    $es_fundamental = in_array($permiso->nombre_permiso, $permisos_bloqueados);
                                    $obligatorio = ($es_fundamental || $es_director);
                                    
                                    // Verificar si el rol tiene este permiso (usando la relación)
                                    $asignado = $rol->permisos->contains('id_permiso', $permiso->id_permiso);
                                    
                                    $checked = $obligatorio ? true : $asignado;
                                    $disabled = $obligatorio ? true : false;
                                @endphp
                                
                                <div class="permiso-item {{ $obligatorio ? 'permiso-obligatorio' : '' }}">
                                    <label>
                                        <input type="checkbox" name="permisos[]" 
                                               value="{{ $permiso->id_permiso }}"
                                               {{ $checked ? 'checked' : '' }}
                                               {{ $disabled ? 'disabled' : '' }}
                                               {{ $obligatorio ? 'data-obligatorio="true"' : '' }}>
                                        
                                        @if($disabled && $checked)
                                            <input type="hidden" name="permisos[]" value="{{ $permiso->id_permiso }}">
                                        @endif

                                        <strong>
                                            {{ $permiso->nombre_permiso }}
                                            @if($obligatorio) <span class="badge-obligatorio">(Fijo)</span> @endif
                                        </strong>
                                    </label>
                                    <p class="text-muted"><i class="fas fa-info-circle"></i> {{ $permiso->descripcion }}</p>
                                </div>
                            @endforeach
                        </div>
                        
                        <div class="form-actions">
                            <button type="submit" class="btn btn-primary">
                                <i class="fas fa-save"></i> Guardar Cambios para {{ $rol->nombre_rol }}
                            </button>
                        </div>
                    </form>
                </div>
                @endforeach
            </div>
            
            <div id="nuevo" class="tab-content">
                <h2><i class="fas fa-user-plus"></i> Crear Nuevo Usuario</h2>
                <form method="POST" action="{{ route('usuarios.store') }}">
                    @csrf
                    <div class="form-group">
                        <label for="nombre_usuario"><i class="fas fa-user"></i> Nombre de Usuario:</label>
                        <input type="text" id="nombre_usuario" name="nombre_usuario" required pattern="[A-Za-z0-9_]{3,20}" title="Solo letras, números y guiones bajos">
                        <small class="help-text">Mínimo 3 caracteres, solo letras, números y _</small>
                    </div>
                    <div class="form-group">
                        <label for="contraseña"><i class="fas fa-lock"></i> Contraseña:</label>
                        <input type="password" id="contraseña" name="contraseña" required minlength="6">
                        <small class="help-text">Mínimo 6 caracteres</small>
                    </div>
                    <div class="form-group">
                        <label for="id_rol"><i class="fas fa-user-tag"></i> Rol:</label>
                        <select id="id_rol" name="id_rol" required>
                            <option value="">Seleccione un rol...</option>
                            @foreach($roles as $rol)
                                <option value="{{ $rol->id_rol }}">{{ $rol->nombre_rol }}</option>
                            @endforeach
                        </select>
                    </div>
                    <button type="submit" class="btn"><i class="fas fa-user-plus"></i> Crear Usuario</button>
                </form>
            </div>
            
            <div id="modalEditarUsuario" class="modal">
                <div class="modal-content">
                    <span class="close" onclick="cerrarModalEdicion()">&times;</span>
                    <h2><i class="fas fa-edit"></i> Editar Usuario</h2>
                    <form id="formEditarUsuario" method="POST" action="">
                        @csrf
                        @method('PUT')
                        <input type="hidden" name="usuario_id" id="editarUsuarioId">
                        
                        <div class="form-group">
                            <label><i class="fas fa-user"></i> Nombre de Usuario:</label>
                            <input type="text" id="editarNombreUsuario" name="nombre_usuario" required>
                        </div>
                        <div class="form-group">
                            <label><i class="fas fa-lock"></i> Nueva Contraseña (opcional):</label>
                            <input type="password" id="editarContraseña" name="contraseña" minlength="6" placeholder="Dejar en blanco para no cambiar">
                        </div>
                        <div class="form-group">
                            <label><i class="fas fa-user-tag"></i> Rol:</label>
                            <select id="editarRol" name="id_rol" required>
                                @foreach($roles as $rol)
                                    <option value="{{ $rol->id_rol }}">{{ $rol->nombre_rol }}</option>
                                @endforeach
                            </select>
                        </div>
                        <button type="submit" class="btn btn-primary"><i class="fas fa-save"></i> Guardar Cambios</button>
                    </form>
                </div>
            </div>
        </div>
    </div>
</div>

<footer class="footer">
    <p>Universidad:</p> <img src="{{ asset('css/uptma_b.png') }}"><p>Grupo de proyecto:</p><img src="{{ asset('css/Imagen1.png') }}">
</footer>

<div id="notificacion-exito" class="notificacion-exito">
    <div class="circulo-exito"><div class="flecha-exito"><svg viewBox="0 0 24 24"><path class="check-path" d="M5 12l5 5l9-13"/></svg></div></div>
    <p class="mensaje-exito">Usuario creado con éxito</p>
</div>
<div id="overlay-notificacion"></div>

<div id="notificacion-eliminacion" class="notificacion-eliminacion">
    <div class="circulo-eliminacion"><div class="icono-eliminacion"><svg viewBox="0 0 24 24"><path class="check-path" d="M5 12l5 5l9-13"/></svg></div></div>
    <p class="mensaje-eliminacion">Usuario eliminado con éxito</p>
</div>
<div id="overlay-eliminacion"></div>

<script src="{{ asset('js/gestion_usuarios.js') }}"></script>

{{-- BLOQUE PARA MOSTRAR NOTIFICACIONES DE RESPALDO/RESTAURACIÓN --}}
@if(session('exito') || session('error'))
<script>
    document.addEventListener('DOMContentLoaded', function() {
        // Datos enviados desde el controlador
        var mensajeExito = "{{ session('exito') }}";
        var mensajeError = "{{ session('error') }}";

        // Función para mostrar la notificación
        function mostrarAlerta(tipo, mensaje) {
            var idNotificacion = tipo === 'exito' ? 'notificacion-exito' : 'notificacion-eliminacion';
            var claseTexto = tipo === 'exito' ? '.mensaje-exito' : '.mensaje-eliminacion';
            
            var notificacion = document.getElementById(idNotificacion);
            var textoElemento = notificacion.querySelector(claseTexto);
            var overlay = document.getElementById('overlay-notificacion') || document.getElementById('overlay-eliminacion');

            if (notificacion && textoElemento) {
                // 1. Inyectamos el texto que viene del controlador
                textoElemento.textContent = mensaje;
                
                // 2. Mostramos la notificación
                notificacion.style.display = 'block';
                if(overlay) overlay.style.display = 'block';

                // 3. La ocultamos automáticamente a los 4 segundos
                setTimeout(function() {
                    notificacion.style.display = 'none';
                    if(overlay) overlay.style.display = 'none';
                }, 4000);
            }
        }

        // Ejecutar según lo que haya llegado
        if (mensajeExito) {
            mostrarAlerta('exito', mensajeExito);
        } else if (mensajeError) {
            mostrarAlerta('error', mensajeError);
        }
    });
</script>
@endif
</body>
</html>