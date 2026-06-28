<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <link rel="stylesheet" href="{{ asset('css/estilos2.css') }}">
    <title>Fe y Alegria Data Manager - Alumnos</title>
    <link rel="icon" href="{{ asset('css/feyalegria.ico') }}">
    
    <script>
        // CONFIGURACIÓN DINÁMICA DE LARAVEL
        var phpLoggedIn = {{ Auth::check() ? 'true' : 'false' }};
        var BACKEND_URL = '{{ url("/api") }}/';
        
        // En esta página SÍ queremos editar/borrar, así que ES_REPORTE es false
        var ES_REPORTE = false; 
    </script>
    
    <script src="https://unpkg.com/xlsx@0.16.9/dist/xlsx.full.min.js"></script>
    <script src="https://unpkg.com/file-saverjs@latest/FileSaver.min.js"></script>
    <script src="https://unpkg.com/tableexport@latest/dist/js/tableexport.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jquery/3.4.0/jquery.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jquery-validate/1.19.1/jquery.validate.min.js"></script>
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
                <a href="{{ url('/alumnos-representantes') }}">
                    <i class="fas fa-users"></i> Alumnos y Representantes
                </a>
                <a href="{{ url('/alumnos') }}" class="activo">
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
            <h1>Datos de los Alumnos</h1>
            <div class="user-info">
                <span>Bienvenido, {{ $username }}</span>
            </div>
        </div>

        <div id="barra-herramientas">
            @can('crear')
            <button id="btnAbrirFormulario" class="boton primario">
                <i class="fas fa-user-plus"></i> Agregar Alumno
            </button>
            @endcan
            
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
                            <th width="200">Acciones</th>
                        </tr>
                    </thead>
                    <tbody id="tablaDatos">
                        </tbody>
                </table>
            </div>

            <div id="listaInvisible" style="display: none;">
                <table>
                    <thead>
                        <tr>
                            <th>N°</th>
                            <th>Nombres</th>
                            <th>Apellidos</th>
                            <th>Cédula</th>
                            <th>Email o Red Social</th>
                            <th>Teléfono</th>
                            <th>Parentesco</th>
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
                        </tr>
                    </thead>
                    <tbody id="invisible_table"></tbody>
                </table>
            </div>
           
            <div id="descarga">
                <div id="busqueda-activa"></div>
    
                @can('generar_reportes')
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
                            <a href="{{ route('reporte.firmado') }}" target="_blank" style="color: #28a745; font-weight: bold; border-top: 1px solid #eee;">
        <i class="fas fa-file-signature"></i> PDF Oficial (Firma Digital)
    </a>
                        </div>
                    </div>
                @endcan
            </div>
        </div>
    </div>
</div>

<div id="formulario" class="modal">
    <div class="modal-content">
        <span class="close">&times;</span>
        <h2 class="titulo-formulario">
            <i class="fas fa-user-graduate"></i>
            <span id="titulo-accion">Agregar Nuevo Alumno</span>
        </h2>
        
        <form id="frmalumnos" enctype="multipart/form-data">
            <div class="seccion-formulario">
                <h3 class="titulo-seccion">
                    <i class="fas fa-users"></i> Información del Representante
                </h3>
                <div class="form-row">
                    <div class="form-group">
                        <label for="id_representante">
                            <i class="fas fa-user-friends"></i> Representante:
                        </label>
                        <select name="id_representante" id="id_representante" required></select>
                    </div>
                    <div class="form-group">
                        <label for="parentesco">
                            <i class="fas fa-heart"></i> Parentesco:
                        </label>
                        <select name="parentesco" id="parentesco" required>
                            <option value="Padre/Madre">Padre/Madre</option>
                            <option value="Tío(a)">Tío(a)</option>
                            <option value="Abuelo(a)">Abuelo(a)</option>
                            <option value="Hermano(a)">Hermano(a)</option>
                            <option value="Tutor Legal">Tutor Legal</option>
                            <option value="Otro">Otro</option>
                        </select>
                    </div>
                </div>
            </div>
            
            <input type="hidden" name="id_alumno" id="id_alumno" value="-1">
            
            <div class="seccion-formulario">
                <h3 class="titulo-seccion">
                    <i class="fas fa-id-card"></i> Información Personal
                </h3>
                <div class="form-row">
                    <div class="form-group">
                        <label for="nombres">
                            <i class="fas fa-signature"></i> Nombres:
                        </label>
                        <input type="text" name="nombres" id="nombres" required pattern="[A-Za-záéíóúÁÉÍÓÚñÑ\s\.\-]{3,50}" placeholder="Ej: Juan David" title="Ingrese un nombre válido">
                    </div>
                    <div class="form-group">
                        <label for="apellidos">
                            <i class="fas fa-signature"></i> Apellidos:
                        </label>
                        <input type="text" name="apellidos" id="apellidos" required pattern="[A-Za-záéíóúÁÉÍÓÚñÑ\s\.\-]{3,50}" placeholder="Ej: González Pérez" title="Ingrese un apellido válido">
                    </div>
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label for="cedula_alumno">
                            <i class="fas fa-id-card"></i> Cédula:
                        </label>
                        <input type="text" name="cedula_alumno" id="cedula_alumno" placeholder="Ej: 12345678 o 1234567890" required pattern="[0-9]{7,11}" title="Ingrese una cédula válida (7 a 11 dígitos)">
                    </div>
                    <div class="form-group">
                        <label for="genero">
                            <i class="fas fa-venus-mars"></i> Género:
                        </label>
                        <select name="genero" id="genero" required>
                            <option value="Masculino">Masculino</option>
                            <option value="Femenino">Femenino</option>
                        </select>
                    </div>
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label for="fecha_de_nacimiento">
                            <i class="fas fa-birthday-cake"></i> Fecha Nacimiento:
                        </label>
                        <input type="date" name="fecha_de_nacimiento" id="fecha_de_nacimiento" required>
                    </div>
                    <div class="form-group">
                        <label for="fecha_de_ingreso">
                            <i class="fas fa-calendar-alt"></i> Fecha Ingreso:
                        </label>
                        <input type="date" name="fecha_de_ingreso" id="fecha_de_ingreso" required>
                    </div>
                </div>
            </div>
            
            <div class="seccion-formulario">
                <h3 class="titulo-seccion">
                    <i class="fas fa-address-book"></i> Información de Contacto
                </h3>
                <div class="form-row">
                    <div class="form-group">
                        <label for="email">
                            <i class="fas fa-envelope"></i> Email/Red Social:
                        </label>
                        <input type="text" name="email" id="email" required 
                        pattern="^[^@\s]+@[^@\s]+\.[^@\s]+$|^@[a-zA-Z0-9_\-\.]+$"
                        placeholder="Ej: ejemplo@correo.com o @usuario_instagram"
                        title="Ingrese un email válido o nombre de usuario de red social (que comience con @)">
                    </div>
                    <div class="form-group">
                        <label for="telefono">
                            <i class="fas fa-phone"></i> Teléfono:
                        </label>
                        <input type="tel" name="telefono" id="telefono" required 
                        placeholder="Ej: +58 412-5551234"
                        pattern="[\d\s\-\+\(\)]{8,20}"
                        title="Número telefónico (8-20 dígitos): acepta formatos de toda Latinoamérica">
                    </div>
                </div>
                
                <div class="form-group">
                    <label for="direccion">
                        <i class="fas fa-map-marker-alt"></i> Dirección:
                    </label>
                    <input type="text" name="direccion" id="direccion" required 
                           maxlength="200"
                           placeholder="Ej: Av. Principal, casa #123" title="Ingrese una dirección válida"> 
                </div>
            </div>
            
            <div class="seccion-formulario">
                <h3 class="titulo-seccion">
                    <i class="fas fa-weight"></i> Datos Físicos
                </h3>
                <div class="form-row">
                    <div class="form-group">
                        <label for="peso">
                            <i class="fas fa-weight"></i> Peso:
                        </label>
                        <input type="text" name="peso" id="peso" required 
                               pattern="\d{1,3}(\.\d{1,2})?(kg|Kg)?"
                               placeholder="Ej: 45.5 o 45.5Kg"
                               title="Ingrese el peso en formato numérico (ej: 45.5 o 45.5Kg)">
                    </div>
                    <div class="form-group">
                        <label for="altura">
                            <i class="fas fa-ruler-vertical"></i> Altura:
                        </label>
                        <input type="text" name="altura" id="altura" required 
                               pattern="\d\.\d{1,2}\s*(m|metros)?"
                               placeholder="Ej: 1.65 o 1.65 metros"
                               title="Ingrese la altura en formato numérico (ej: 1.65 o 1.65 metros)">
                    </div>
                    <div class="form-group">
                        <label for="talla">
                            <i class="fas fa-tshirt"></i> Talla:
                        </label>
                        <select name="talla" id="talla" required>
                            <option value="P">P</option>
                            <option value="S">S</option>
                            <option value="M">M</option>
                            <option value="L">L</option>
                            <option value="XL">XL</option>
                            <option value="XXL">XXL</option>
                        </select>
                    </div>
                </div>
            </div>
            
            <div class="seccion-formulario">
                <h3 class="titulo-seccion">
                    <i class="fas fa-graduation-cap"></i> Información Académica
                </h3>
                <div class="form-row">
                    <div class="form-group">
                        <label for="grado">
                            <i class="fas fa-school"></i> Grado:
                        </label>
                        <select name="grado" id="grado" required>
                            <option value="1ro A">1ro A</option>
                            <option value="1ro B">1ro B</option>
                            <option value="1ro C">1ro C</option>
                            <option value="2do A">2do A</option>
                            <option value="2do B">2do B</option>
                            <option value="2do C">2do C</option>
                            <option value="3ro A">3ro A</option>
                            <option value="3ro B">3ro B</option>
                            <option value="3ro C">3ro C</option>
                            <option value="4to A">4to A</option>
                            <option value="4to B">4to B</option>
                            <option value="4to C">4to C</option>
                            <option value="5to A">5to A</option>
                            <option value="5to B">5to B</option>
                            <option value="5to C">5to C</option>
                            <option value="6to A">6to A</option>
                            <option value="6to B">6to B</option>
                            <option value="6to C">6to C</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="promedio">
                            <i class="fas fa-chart-line"></i> Promedio:
                        </label>
                        <input type="number" name="promedio" id="promedio" min="0" max="20" step="0.01" required placeholder="Ej: 15.75" title="Ingrese un promedio válido (entre 0 y 20)">
                    </div>
                </div>
            </div>
            
            <div class="seccion-formulario">
                <h3 class="titulo-seccion">
                    <i class="fas fa-info-circle"></i> Información Adicional
                </h3>
                <div class="form-row">
                    <div class="form-group">
                        <label for="etnia">
                            <i class="fas fa-globe-americas"></i> Etnia:
                        </label>
                        <select name="etnia" id="etnia" required>
                            <option value="Ninguna">Ninguna</option>
                            <option value="Wayuu">Wayuu</option>
                            <option value="Bari">Bari</option>
                            <option value="Yukpa">Yukpa</option>
                            <option value="Japreria">Japreria</option>
                            <option value="Anu">Añu</option>
                            <option value="Paraujanos">Paraujanos</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="discapacidad">
                            <i class="fas fa-wheelchair"></i> Discapacidad/Enfermedad:
                        </label>
                        <input type="text" name="discapacidad" id="discapacidad" required 
                               maxlength="100" value="Ninguna" 
                               placeholder="Ej: Ninguna o especifique" title="Ingrese una discapacidad o enfermedad válida">
                    </div>
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label for="nacionalidad">
                            <i class="fas fa-flag"></i> Nacionalidad:
                        </label>
                        <input type="text" name="nacionalidad" id="nacionalidad" required 
                               pattern="[A-Za-záéíóúÁÉÍÓÚñÑ\s]{3,50}" value="Venezolano(a)"
                               placeholder="Ej: Venezolano" title="Ingrese una nacionalidad válida">
                    </div>
                </div>
            </div>
            
            <div class="seccion-formulario">
                <h3 class="titulo-seccion">
                    <i class="fas fa-map"></i> Ubicación
                </h3>
                <div class="form-row">
                    <div class="form-group">
                        <label for="estado_donde_nacio">
                            <i class="fas fa-map-pin"></i> Estado Nacimiento:
                        </label>
                        <input type="text" name="estado_donde_nacio" id="estado_donde_nacio" required 
                               pattern="[A-Za-záéíóúÁÉÍÓÚñÑ\s]{3,50}"
                               placeholder="Ej: Zulia" title="Ingrese un estado válido">
                    </div>
                    <div class="form-group">
                        <label for="municipio_donde_nacio">
                            <i class="fas fa-map-pin"></i> Municipio Nacimiento:
                        </label>
                        <input type="text" name="municipio_donde_nacio" id="municipio_donde_nacio" required pattern="[A-Za-záéíóúÁÉÍÓÚñÑ\s]{3,50}"placeholder="Ej: Maracaibo" title="Ingrese un municipio válido">
                    </div>
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label for="estado_donde_vive_actualmente">
                            <i class="fas fa-home"></i> Estado Actual:
                        </label>
                        <input type="text" name="estado_donde_vive_actualmente" id="estado_donde_vive_actualmente" required placeholder="Ej: Zulia" pattern="[A-Za-záéíóúÁÉÍÓÚñÑ\s]{3,50}" title="Ingrese un estado válido">
                    </div>
                    <div class="form-group">
                        <label for="municipio_donde_vive_actualmente">
                            <i class="fas fa-home"></i> Municipio Actual:
                        </label>
                        <input type="text" name="municipio_donde_vive_actualmente" id="municipio_donde_vive_actualmente" required placeholder="Ej: Maracaibo" pattern="[A-Za-záéíóúÁÉÍÓÚñÑ\s]{3,50}" title="Ingrese un municipio válido">
                    </div>
                </div>
            </div>
            
            <div class="seccion-formulario">
                <h3 class="titulo-seccion">
                    <i class="fas fa-camera"></i> Fotografía
                </h3>
                <div class="form-group">
                    <label for="foto">
                        <i class="fas fa-image"></i> Foto del Alumno:
                    </label>
                    <div class="foto-container">
                        <input type="file" name="foto" id="foto" accept="image/*">
                        <div class="preview-container">
                            <img src="{{ asset('css/default.png') }}" id="imgDefault" class="fotico">
                            <span class="preview-text">Vista previa</span>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="form-botones">
                <input type="submit" value="Guardar" id="btnOk" class="boton primario">
                <input type="reset" value="Cancelar" id="btnCancelar" class="boton">
            </div>
        </form>
    </div>
</div>

<footer class="footer">
    <p>Universidad:</p> 
    <img src="{{ asset('css/uptma_b.png') }}" title="Universidad Politecnica Territorial de Maracaibo">
    <p>Grupo de proyecto:</p>
    <img src="{{ asset('css/Imagen1.png') }}" title="Logo Grupo 1">
</footer>

<script src="{{ asset('js/app3.js') }}"></script>

<div id="notificacion-exito" class="notificacion-exito">
    <div class="circulo-exito"><div class="flecha-exito"><svg viewBox="0 0 24 24"><path class="check-path" d="M5 12l5 5l9-13"/></svg></div></div>
    <p class="mensaje-exito">Alumno agregado con éxito</p>
</div>
<div id="overlay-notificacion"></div>

<div id="notificacion-eliminacion" class="notificacion-eliminacion">
    <div class="circulo-eliminacion">
        <div class="flecha-eliminacion">
            <svg viewBox="0 0 24 24"><path class="check-path-eliminacion" d="M5 12l5 5l9-13"/></svg>
        </div>
    </div>
    <p class="mensaje-eliminacion">Alumno eliminado con éxito</p>
</div>
<div id="overlay-eliminacion"></div>

@if(session('bienvenida'))
    <div id="bienvenida-overlay">
        <div id="bienvenida-container">
            <div id="bienvenida-icono">
                <i class="fas fa-school"></i>
            </div>
            <h2 id="bienvenida-titulo">¡Bienvenido a Data Manager!</h2>
            <p id="bienvenida-mensaje">
                Sistema de Gestión Estudiantil<br>
                Sesión iniciada como:<br>
                <span id="bienvenida-usuario">{{ Auth::user()->nombre_usuario }}</span>
            </p>
        </div>
    </div>

    <script>
    document.addEventListener('DOMContentLoaded', function() {
        const overlay = document.getElementById('bienvenida-overlay');
        
        if (overlay) {
            // Mostrar con un pequeño retraso
            setTimeout(() => {
                overlay.classList.add('mostrar');
            }, 100);

            // Ocultar automáticamente
            setTimeout(() => {
                overlay.classList.remove('mostrar');
                setTimeout(() => { overlay.remove(); }, 500); 
            }, 3000);

            // Permitir cerrar con clic
            overlay.addEventListener('click', () => {
                overlay.classList.remove('mostrar');
                setTimeout(() => overlay.remove(), 500);
            });
        }
    });
    </script>
@endif
</body>
</html>

</body>
</html>