<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="stylesheet" href="{{ asset('css/horarios.css') }}">
    <title>Fe y Alegría Data Manager - Horarios Académicos</title>
    <link rel="icon" href="{{ asset('css/feyalegria.ico') }}">
    
    @php
        // Lógica de día actual (migrada de tu PHP original)
        date_default_timezone_set('America/Caracas');
        $diasSemana = [
            'Monday' => 'LUNES', 'Tuesday' => 'MARTES', 'Wednesday' => 'MIÉRCOLES',
            'Thursday' => 'JUEVES', 'Friday' => 'VIERNES', 'Saturday' => 'SÁBADO', 'Sunday' => 'DOMINGO'
        ];
        $diaActual = $diasSemana[date('l')] ?? 'LUNES';
    @endphp

    <script>
        var phpLoggedIn = {{ Auth::check() ? 'true' : 'false' }};
        var diaActual = '{{ $diaActual }}';
        var BACKEND_URL = '{{ url("/api") }}/'; // Conexión a la API de Laravel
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
                <a href="{{ url('/alumnos-representantes') }}">
                    <i class="fas fa-users"></i> Alumnos y Representantes
                </a>
                <a href="{{ url('/alumnos') }}">
                    <i class="fas fa-user-graduate"></i> Alumnos
                </a>
                <a href="{{ url('/representantes') }}">
                    <i class="fas fa-user-friends"></i> Representantes
                </a>
            @endcan

            @can('gestion_horarios')
                <a href="{{ url('/horarios') }}" class="activo">
                    <i class="fas fa-clock"></i> Horarios Académicos
                </a>
                <a href="{{ url('/docentes') }}">
                    <i class="fas fa-chalkboard-teacher"></i> Gestión de Docentes
                </a>
            @endcan

            @can('consultar_promedios')
                <a href="{{ url('/promedios') }}">
                    <i class="fas fa-chart-line"></i> Ver Promedios
                </a>
            @endcan
            
            @can('gestion_usuarios')
                <a href="{{ url('/gestion-usuarios') }}">
                    <i class="fas fa-users-cog"></i> Gestión de Usuarios
                </a>
            @endcan
            
            <a href="{{ asset('recursos/documentos/manual de usuario 09-05-2025.pdf') }}" target="_blank">
    <i class="fas fa-question-circle"></i> Ayuda
</a>
            <a href="{{ route('logout') }}"><i class="fas fa-sign-out-alt"></i> Cerrar Sesión</a>
        </div>
    </div>

    <button id="btn-menu" class="no-print"><i class="fas fa-bars"></i></button>

    <div id="contenido-principal" class="menu-cerrado">
        <div id="cabecera">
            <h1><i class="fas fa-school"></i> Horarios Académicos 2025-2026 - César David Rincón</h1>
            
            <div class="cabecera-right">
                <div class="user-info no-print">
                    <span><i class="fas fa-user"></i> {{ $username }}</span>
                    <span style="margin-left: 15px; color: #4caf50;">
                        <i class="fas fa-calendar-day"></i> Hoy: {{ $diaActual }}
                    </span>
                </div>
                <img src="{{ asset('css/feyalegria.png') }}" alt="Fe y Alegría" class="logo-corazon">
            </div>
        </div>

        <div id="barra-herramientas" class="no-print">
            @can('crear')
                <button id="btnAgregarHorario" class="boton primario">
                    <i class="fas fa-plus-circle"></i> Agregar Clase
                </button>
            @endcan
            
            <div class="btn-acciones">
                <button id="btnRefrescar" class="boton btn-refrescar"><i class="fas fa-sync-alt"></i> Actualizar</button>
                <button id="btnImprimir" class="boton btn-imprimir"><i class="fas fa-print"></i> Imprimir</button>
                <button id="btnVistaCompleta" class="boton" style="background: #6f42c1; color: white;">
                    <i class="fas fa-expand"></i> Vista Completa
                </button>
            </div>
        </div>

        <div class="filtros-horarios no-print">
            <div class="filtro-grupo">
                <label><i class="fas fa-filter"></i> Ver:</label>
                <div class="selector-dias">
                    <button class="btn-dia activo" data-dia="TODOS"><i class="fas fa-th-large"></i> Todos</button>
                    <button class="btn-dia {{ $diaActual == 'LUNES' ? 'hoy' : '' }}" data-dia="LUNES">Lunes</button>
                    <button class="btn-dia {{ $diaActual == 'MARTES' ? 'hoy' : '' }}" data-dia="MARTES">Martes</button>
                    <button class="btn-dia {{ $diaActual == 'MIÉRCOLES' ? 'hoy' : '' }}" data-dia="MIÉRCOLES">Miércoles</button>
                    <button class="btn-dia {{ $diaActual == 'JUEVES' ? 'hoy' : '' }}" data-dia="JUEVES">Jueves</button>
                    <button class="btn-dia {{ $diaActual == 'VIERNES' ? 'hoy' : '' }}" data-dia="VIERNES">Viernes</button>
                </div>
            </div>
            
            <div class="filtro-grupo">
                <label><i class="fas fa-graduation-cap"></i> Grado:</label>
                <select id="filtroGrado" class="filtro-select"><option value="TODOS">Todos los grados</option></select>
            </div>
            <div class="filtro-grupo">
                <label><i class="fas fa-chalkboard-teacher"></i> Profesor:</label>
                <select id="filtroProfesor" class="filtro-select"><option value="TODOS">Todos los profesores</option></select>
            </div>
            <div class="filtro-grupo">
                <label><i class="fas fa-door-open"></i> Aula:</label>
                <select id="filtroAula" class="filtro-select"><option value="TODAS">Todas las aulas</option></select>
            </div>
        </div>

        <div id="tabla">
            <div id="titulo-reporte" class="titulo-reporte" style="display: none;"></div>
            <div class="tabla-horarios-container">
                <table class="tabla-horarios" id="tablaHorarios">
                    <thead>
                        <tr>
                            <th class="hora-columna">HORA</th>
                            <th class="dia-columna">LUNES</th>
                            <th class="dia-columna">MARTES</th>
                            <th class="dia-columna">MIÉRCOLES</th>
                            <th class="dia-columna">JUEVES</th>
                            <th class="dia-columna">VIERNES</th>
                        </tr>
                    </thead>
                    <tbody id="cuerpoHorarios">
                        <tr>
                            <td colspan="6" style="text-align: center; padding: 40px;">
                                <i class="fas fa-spinner fa-spin fa-2x" style="color: #dc3545;"></i>
                                <p style="margin-top: 15px; color: #666;">Cargando horarios...</p>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <div id="descarga" class="no-print"><div id="busqueda-activa"></div></div>
        </div>
    </div>
</div>

<div id="modalHorario" class="modal modal-horario">
    <div class="modal-content">
        <span class="close">&times;</span>
        <h2 class="titulo-formulario"><i class="fas fa-clock"></i> <span id="titulo-modal">Agregar Nueva Clase</span></h2>
        <form id="frmHorario">
            <input type="hidden" name="id_horario" id="id_horario" value="-1">
            <div class="seccion-formulario">
                <h3 class="titulo-seccion"><i class="fas fa-info-circle"></i> Información de la Clase</h3>
                <div class="form-row">
                    <div class="form-group">
                        <label for="profesor"><i class="fas fa-chalkboard-teacher"></i> Profesor: *</label>
                        <select name="profesor" id="profesor" required><option value="">Seleccione primero un profesor...</option></select>
                    </div>
                    <div class="form-group">
                        <label for="materia"><i class="fas fa-book"></i> Materia: *</label>
                        <select name="materia" id="materia" required disabled><option value="">Seleccione un profesor primero</option></select>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="grado"><i class="fas fa-graduation-cap"></i> Grado: *</label>
                        <select name="grado" id="grado" required><option value="">Seleccione un grado</option></select>
                    </div>
                    <div class="form-group">
                        <label for="periodo_academico"><i class="fas fa-calendar-alt"></i> Periodo:</label>
                        <input type="text" name="periodo_academico" id="periodo_academico" value="2025-2026" readonly style="background: #f8f9fa;">
                    </div>
                </div>
            </div>
            
            <div class="seccion-formulario">
                <h3 class="titulo-seccion"><i class="fas fa-calendar-alt"></i> Horario y Ubicación</h3>
                <div class="form-row">
                    <div class="form-group">
                        <label for="dia_semana"><i class="fas fa-calendar-day"></i> Día: *</label>
                        <select name="dia_semana" id="dia_semana" required>
                            <option value="">Seleccione un día</option>
                            <option value="LUNES">Lunes</option>
                            <option value="MARTES">Martes</option>
                            <option value="MIÉRCOLES">Miércoles</option>
                            <option value="JUEVES">Jueves</option>
                            <option value="VIERNES">Viernes</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="aula"><i class="fas fa-door-open"></i> Aula: *</label>
                        <select name="aula" id="aula" required><option value="">Seleccione un aula</option></select>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="hora_inicio"><i class="fas fa-clock"></i> Hora Inicio: *</label>
                        <select name="hora_inicio" id="hora_inicio" required>
                            <option value="">Seleccione hora</option>
                            <option value="07:00">07:00</option><option value="07:40">07:40</option>
                            <option value="08:40">08:40</option><option value="09:20">09:20</option>
                            <option value="10:00">10:00</option><option value="10:40">10:40</option>
                            <option value="11:20">11:20</option><option value="12:00">12:00</option>
                            <option value="13:00">13:00</option><option value="13:40">13:40</option>
                            <option value="14:20">14:20</option><option value="15:00">15:00</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="hora_fin"><i class="fas fa-clock"></i> Hora Fin: *</label>
                        <select name="hora_fin" id="hora_fin" required>
                            <option value="">Seleccione hora</option>
                            <option value="07:40">07:40</option><option value="08:20">08:20</option>
                            <option value="09:20">09:20</option><option value="10:00">10:00</option>
                            <option value="10:40">10:40</option><option value="11:20">11:20</option>
                            <option value="12:00">12:00</option><option value="12:40">12:40</option>
                            <option value="13:40">13:40</option><option value="14:20">14:20</option>
                            <option value="15:00">15:00</option><option value="15:40">15:40</option>
                        </select>
                    </div>
                </div>
                <div class="form-group">
                    <div id="mensajeDisponibilidad" style="margin-top: 10px; padding: 10px; border-radius: 4px; display: none;"></div>
                </div>
            </div>
            
            <div class="form-botones">
                <input type="submit" value="Guardar" id="btnGuardarHorario" class="boton primario">
                <input type="reset" value="Cancelar" id="btnCancelarHorario" class="boton">
            </div>
        </form>
    </div>
</div>

<div id="modalDetalles" class="modal">
    <div class="modal-content">
        <span class="close">&times;</span>
        <h2 class="titulo-formulario"><i class="fas fa-info-circle"></i> <span id="titulo-detalles">Detalles</span></h2>
        <div id="contenidoDetalles"></div>
        <div class="form-botones">
            <button id="btnEditarDesdeDetalles" class="boton primario"><i class="fas fa-edit"></i> Editar</button>
            <button id="btnEliminarDesdeDetalles" class="boton" style="background: #dc3545; color: white;"><i class="fas fa-trash"></i> Eliminar</button>
            <button id="btnCerrarDetalles" class="boton"><i class="fas fa-times"></i> Cerrar</button>
        </div>
    </div>
</div>

<div id="modalConfirmacion" class="modal modal-confirmacion">
    <div class="modal-content confirmacion-content">
        <div class="icono-alerta"><i class="fas fa-exclamation-triangle"></i></div>
        <h3>¿Estás seguro?</h3>
        <p>Estás a punto de eliminar esta clase permanentemente.</p>
        <div class="botones-confirmacion">
            <button id="btnCancelarEliminar" class="boton-gris">Cancelar</button>
            <button id="btnConfirmarEliminar" class="boton-rojo"><i class="fas fa-trash-alt"></i> Sí, Eliminar</button>
        </div>
    </div>
</div>

<div id="notificacion-exito" class="modal-notificacion">
    <div class="circulo-exito"><i class="fas fa-check"></i></div>
    <div class="mensaje-exito creacion">Clase agregada con éxito</div>
</div>
<div id="notificacion-eliminacion" class="modal-notificacion">
    <div class="circulo-eliminacion"><i class="fas fa-trash"></i></div>
    <div class="mensaje-exito">Clase eliminada con éxito</div>
</div>

<footer class="footer">
    <p>Universidad:</p> <img src="{{ asset('css/uptma_b.png') }}">
    <p>Grupo de proyecto:</p> <img src="{{ asset('css/Imagen1.png') }}">
</footer>

<script src="{{ asset('js/horarios.js') }}"></script>
</body>
</html>