<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="stylesheet" href="{{ asset('css/estilos2.css') }}">
    <title>Promedios - Fe y Alegría</title>
    <link rel="icon" href="{{ asset('css/feyalegria.ico') }}">
    
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.3.1/jspdf.umd.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.5.13/jspdf.plugin.autotable.min.js"></script>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.1.1/css/all.min.css">
    
    <script>
        var phpLoggedIn = {{ Auth::check() ? 'true' : 'false' }};
        // Apuntar a la API de Laravel
        var BACKEND_URL = '{{ url("/api") }}/';
    </script>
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
                <a href="{{ url('/horarios') }}">
                    <i class="fas fa-clock"></i> Horarios Académicos
                </a>
                <a href="{{ url('/docentes') }}">
                    <i class="fas fa-chalkboard-teacher"></i> Gestión de Docentes
                </a>
            @endcan

            @can('consultar_promedios')
                <a href="{{ url('/promedios') }}" class="activo">
                    <i class="fas fa-chart-line"></i> Ver Promedios
                </a>
            @endcan
            
            <div class="menu-desplegable">
                <a href="#" class="menu-titulo">
                    <i class="fas fa-filter"></i> Filtros
                    <i class="fas fa-chevron-down flecha"></i>
                </a>
                <div class="submenu">
                    <a href="#" class="opcion-busqueda" data-tipo="general">
                        <i class="fas fa-chart-bar"></i> Promedio General
                    </a>
                    <a href="#" class="opcion-busqueda" data-tipo="anio">
                        <i class="fas fa-calendar-alt"></i> Por Año
                    </a>
                    <a href="#" class="opcion-busqueda" data-tipo="seccion">
                        <i class="fas fa-graduation-cap"></i> Por Sección
                    </a>
                    <a href="#" class="opcion-busqueda" data-tipo="genero">
                        <i class="fas fa-venus-mars"></i> Por Género
                    </a>
                </div>
            </div>
            
            @can('gestion_usuarios')
                <a href="{{ url('/gestion-usuarios') }}">
                    <i class="fas fa-users-cog"></i> Gestión de Usuarios
                </a>
            @endcan
            
            <a href="{{ asset('recursos/documentos/manual de usuario 09-05-2025 .p.pdf') }}" target="_blank">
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
            <h1>Promedios Académicos de Fe y Alegría Lcdo. César David Rincón</h1>
            <div class="user-info">
                <span>Bienvenido, {{ $username }}</span>
            </div>
        </div>

        <div id="barra-herramientas">
            <div class="contador-alumnos">
                <span id="contador-resultados">Cargando resultados...</span>
            </div>
            
            @can('generar_reportes')
                <div class="exportar" style="position: relative;">
                    <button id="btnExportarPrincipal" class="boton">
                        <i class="fas fa-file-export"></i> Exportar
                    </button>
                    
                    <div class="dropdown-content" id="dropdownExport" style="right: 0; left: auto; min-width: 240px;">
                        
                        <a href="#" id="btnExportarPromedio">
                            <i class="fas fa-file-pdf"></i> PDF Simple (Gráfico)
                        </a>
                        
                        <a href="{{ route('reporte.firmado.promedios') }}" 
   id="btnExportarFirmado" 
   target="_blank" 
   style="color: #28a745; font-weight: bold; border-top: 1px solid #eee;">
    <i class="fas fa-file-signature"></i> Reporte Oficial (Firmado)
</a>
                    </div>
                </div>
            @endcan
        </div>

        <div id="tabla">
            <div id="filtros-activos"></div>
            
            <div class="resultados-promedios">
                <div class="grafico-container">
                    <canvas id="graficoPromedios"></canvas>
                </div>
                
                <div class="tabla-promedios-container">
                    <table id="tablaPromedios">
                        <thead>
                            <tr>
                                <th>Categoría</th>
                                <th>Promedio</th>
                                <th>Cantidad Alumnos</th>
                            </tr>
                        </thead>
                        <tbody id="cuerpoTablaPromedios">
                            <tr>
                                <td colspan="3" style="text-align:center;">Cargando datos...</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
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

<script src="{{ asset('js/promedios.js') }}"></script>
<script>
    document.addEventListener('DOMContentLoaded', function() {
        const btnExportar = document.getElementById('btnExportarPrincipal');
        const dropdown = document.getElementById('dropdownExport');

        if (btnExportar && dropdown) {
            // Abrir/Cerrar menú
            btnExportar.addEventListener('click', function(e) {
                e.stopPropagation();
                dropdown.style.display = dropdown.style.display === 'block' ? 'none' : 'block';
            });

            // Cerrar al hacer clic fuera
            document.addEventListener('click', function(e) {
                if (!btnExportar.contains(e.target)) {
                    dropdown.style.display = 'none';
                }
            });
        }
    });
</script>
</body>
</html>