<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="stylesheet" href="{{ asset('css/docentes.css') }}">
    <title>Gestión de Docentes - Fe y Alegría</title>
    <link rel="icon" href="{{ asset('css/feyalegria.ico') }}">
    <script>
        var phpLoggedIn = {{ Auth::check() ? 'true' : 'false' }};
        var BACKEND_URL = '{{ url("/api") }}/';
    </script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jquery/3.4.0/jquery.min.js"></script>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.1.1/css/all.min.css">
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
                <a href="{{ url('/docentes') }}" class="activo"><i class="fas fa-chalkboard-teacher"></i> Gestión de Docentes</a>
            @endcan

            @can('consultar_promedios')
                <a href="{{ url('/promedios') }}"><i class="fas fa-chart-line"></i> Ver Promedios</a>
            @endcan
            
            @can('gestion_usuarios')
                <a href="{{ url('/gestion-usuarios') }}"><i class="fas fa-users-cog"></i> Gestión de Usuarios</a>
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
            <h1>Gestión de Docentes</h1>
            <div class="user-info">
                <span>Bienvenido, {{ $username }}</span>
            </div>
        </div>

        <div id="barra-herramientas">
            @can('crear')
                <button id="btnAgregarDocente" class="boton primario">
                    <i class="fas fa-plus-circle"></i> Nuevo Docente
                </button>
            @endcan
            <button id="btnRefrescar" class="boton btn-refrescar">
                <i class="fas fa-sync-alt"></i> Actualizar Lista
            </button>
            <div class="contador-registros">
                <span id="contador-docentes">0 Docentes</span>
            </div>
        </div>

        <div id="tabla">
            <table>
                <thead>
                    <tr>
                        <th width="80">Foto</th>
                        <th width="120">Cédula</th>
                        <th>Apellidos y Nombres</th>
                        <th>Materias Asignadas</th>
                        <th width="180">Acciones</th>
                    </tr>
                </thead>
                <tbody id="cuerpoDocentes"></tbody>
            </table>
        </div>
    </div>
</div>

<div id="modalDocente" class="modal">
    <div class="modal-content">
        <span class="close">&times;</span>
        <h2 class="titulo-formulario"><i class="fas fa-chalkboard-teacher"></i> <span id="tituloModal">Nuevo Docente</span></h2>
        
        <form id="frmDocente" enctype="multipart/form-data">
            <input type="hidden" name="id_docente" id="id_docente" value="-1">
            
            <div style="display: flex; gap: 20px; flex-wrap: wrap;">
                <div style="flex: 1; min-width: 200px; text-align: center;">
                    <div class="seccion-formulario" style="height: 100%;">
                        <h3 class="titulo-seccion"><i class="fas fa-camera"></i> Fotografía</h3>
                        <div class="preview-container">
                            <img src="{{ asset('css/default_docente.png') }}" id="previewFoto" class="preview-img">
                        </div>
                        <input type="file" name="foto" id="foto" accept="image/*" style="display:none">
                        <button type="button" class="boton" onclick="document.getElementById('foto').click()" style="width: 100%;">
                            <i class="fas fa-upload"></i> Subir Foto
                        </button>
                    </div>
                </div>

                <div style="flex: 2; min-width: 300px;">
                    <div class="seccion-formulario">
                        <h3 class="titulo-seccion"><i class="fas fa-id-card"></i> Datos Personales</h3>
                        <div class="form-group">
                            <label><i class="fas fa-fingerprint"></i> Cédula: *</label>
                            <input type="text" name="cedula" id="cedula" required pattern="[0-9]{6,12}" title="Solo números (6-12 dígitos)" placeholder="Ej: 12345678">
                        </div>
                        <div class="form-row">
                            <div class="form-group">
                                <label>Nombres: *</label>
                                <input type="text" name="nombres" id="nombres" required placeholder="Ej: Pedro José">
                            </div>
                            <div class="form-group">
                                <label>Apellidos: *</label>
                                <input type="text" name="apellidos" id="apellidos" required placeholder="Ej: Pérez Lopez">
                            </div>
                        </div>
                    </div>

                    <div class="seccion-formulario">
                        <h3 class="titulo-seccion"><i class="fas fa-book"></i> Información Académica</h3>
                        <div class="form-group">
                            <label><i class="fas fa-list-ul"></i> Materias que imparte: *</label>
                            <input type="text" name="materias" id="materias" required placeholder="Ej: Matemática, Física, Deporte">
                            <small style="color: #666; font-size: 0.8rem; margin-top: 5px; display: block;">
                                <i class="fas fa-info-circle"></i> Separe las materias con comas.
                            </small>
                        </div>
                    </div>
                </div>
            </div>

            <div class="form-botones">
                <button type="submit" class="boton primario">Guardar Datos</button>
                <button type="button" class="boton" id="btnCancelar">Cancelar</button>
            </div>
        </form>
    </div>
</div>

<div id="notificacion-exito" class="notificacion-exito">
    <div class="circulo-exito">
        <div class="flecha-exito">
            <svg viewBox="0 0 24 24"><path class="check-path" d="M5 12l5 5l9-13"/></svg>
        </div>
    </div>
    <p class="mensaje-exito">Operación exitosa</p>
</div>
<div id="overlay-notificacion"></div>

<div id="notificacion-eliminacion" class="notificacion-eliminacion">
    <div class="circulo-eliminacion">
        <div class="flecha-eliminacion">
            <svg viewBox="0 0 24 24"><path class="check-path-eliminacion" d="M5 12l5 5l9-13"/></svg>
        </div>
    </div>
    <p class="mensaje-eliminacion">Docente eliminado</p>
</div>
<div id="overlay-eliminacion"></div>

<footer class="footer">
    <p>Universidad:</p> <img src="{{ asset('css/uptma_b.png') }}">
    <p>Grupo de proyecto:</p> <img src="{{ asset('css/Imagen1.png') }}">
</footer>

<script src="{{ asset('js/docentes.js') }}"></script>
</body>
</html>