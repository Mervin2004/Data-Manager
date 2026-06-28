<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="stylesheet" href="{{ asset('css/estilos1.css') }}">
    <title>Fe y Alegria Data Manager - Alumnos y Representantes</title>
    <link rel="icon" href="{{ asset('css/feyalegria.ico') }}">
    
    <script>
        // En Laravel, la sesión ya está validada por el middleware
        var phpLoggedIn = true; 
        // URL base para que JS sepa dónde buscar la API
        var BACKEND_URL = '{{ url("/api") }}/';
    </script>
    
    <script src="https://unpkg.com/xlsx@0.16.9/dist/xlsx.full.min.js"></script>
    <script src="https://unpkg.com/file-saverjs@latest/FileSaver.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.3.1/jspdf.umd.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.5.13/jspdf.plugin.autotable.min.js"></script>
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
                <a href="{{ url('/alumnos-representantes') }}" class="activo">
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
                <a href="{{ url('/horarios') }}">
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
            
            <div class="menu-desplegable">
                <a href="#" class="menu-titulo">
                    <i class="fas fa-search"></i> Buscar
                    <i class="fas fa-chevron-down flecha"></i>
                </a>
                <div class="submenu">
                    <a href="#" class="opcion-busqueda" data-tipo="general">
                        <i class="fas fa-search"></i> Búsqueda General
                    </a>
                    <a href="#" class="opcion-busqueda" data-tipo="etnia">
                        <i class="fas fa-users"></i> Por Etnia
                    </a>
                    <a href="#" class="opcion-busqueda" data-tipo="grado">
                        <i class="fas fa-graduation-cap"></i> Por Grado/Sección
                    </a>
                    <a href="#" class="opcion-busqueda" data-tipo="representante">
                        <i class="fas fa-user-friends"></i> Por Representante
                    </a>
                </div>
            </div>
            
            @can('gestion_usuarios')
                <a href="{{ url('/gestion-usuarios') }}">
                    <i class="fas fa-users-cog"></i> Gestión de Usuarios
                </a>
            @endcan
            
            <a href="{{ asset('recursos/documentos/manual de usuario 09-05-2025.pdf') }}" target="_blank">
    <i class="fas fa-question-circle"></i> Ayuda
</a>
            
            <a href="{{ route('logout') }}">
                <i class="fas fa-sign-out-alt"></i> Cerrar Sesión
            </a>
        </div>
    </div>

    <button id="btn-menu">
        <i class="fas fa-bars"></i>
    </button>

    <div id="contenido-principal" class="menu-cerrado">
        <div id="cabecera">
            <h1>Datos de los Alumnos y Representantes</h1>
            <div class="user-info">
                <span>Bienvenido, {{ $username ?? 'Usuario' }}</span>
            </div>
        </div>

        <div id="barra-herramientas">
            <div class="contador-alumnos">
                <span id="contador-alumnos">0 alumnos</span>
            </div>
        </div>

        <div id="tabla">
            <div id="lista">
                <table>
                    <thead>
                        <tr>
                            <th width="80">Foto</th>
                            <th width="150">Nombres</th>
                            <th width="150">Apellidos</th>
                            <th width="120">Cédula</th>
                            <th width="100">Promedio</th>
                            <th width="120">Año y Sección</th>
                            <th width="80">Acciones</th>
                        </tr>
                    </thead>
                    <tbody id="tablaDatos">
                        </tbody>
                </table>
            </div>

            <div id="listaInvisible" style="display: none;">
                <table id="tablaExportacionCompleta">
                    <thead>
                        <tr>
                            <th>N°</th>
                            <th>Nombres</th>
                            <th>Apellidos</th>
                            <th>Cédula</th>
                            <th>Email</th>
                            <th>Teléfono</th>
                            <th>Género</th>
                            <th>Fecha Nacimiento</th>
                            <th>Peso</th>
                            <th>Altura</th>
                            <th>Talla</th>
                            <th>Dirección</th>
                            <th>Grado</th>
                            <th>Etnia</th>
                            <th>Discapacidad</th>
                            <th>Fecha Ingreso</th>
                            <th>Nacionalidad</th>
                            <th>Estado Nac.</th>
                            <th>Mun. Nac.</th>
                            <th>Estado Act.</th>
                            <th>Mun. Act.</th>
                            <th>Promedio</th>
                            <th>Nombre Rep.</th>
                            <th>Cédula Rep.</th>
                        </tr>
                    </thead>
                    <tbody id="invisible_table">
                        </tbody>
                </table>
            </div>
           
            <div id="descarga">
                <div id="busqueda-activa"></div>
    
                @if(true)
                   <div class="exportar">
                       <button id="btnExportarPrincipal" class="boton">
                          <i class="fas fa-file-export"></i> Exportar
                       </button>
                       <div class="dropdown-content" id="dropdownExport">
                           <a href="#" id="btnExportarExcel">
                              <i class="fas fa-file-excel"></i> Exportar a Excel
                           </a>
                           <a href="#" id="btnExportarPDF">
                              <i class="fas fa-file-pdf"></i> Exportar a PDF
                           </a>
                           <a href="{{ route('reporte.firmado.representantes') }}" target="_blank" style="color: #28a745; font-weight: bold; border-top: 1px solid #eee;">
        <i class="fas fa-file-signature"></i> PDF Oficial (Firma Digital)
    </a>
                       </div>
                   </div>
                @endif
            </div>
        </div>
    </div>
</div>

<footer class="footer">
    <p>Universidad:</p> 
    <img src="{{ asset('css/uptma_b.png') }}" title="Universidad Politecnica Territorial de Maracaibo">
    <p>Grupo de proyecto:</p>
    <img src="{{ asset('css/Imagen1.png') }}" title="Logo Grupo 1">
</footer>

<script src="{{ asset('js/app.js') }}"></script>
</body>
</html>