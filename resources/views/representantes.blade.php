<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="stylesheet" href="{{ asset('css/estilos3.css') }}">
    <title>Fe y Alegria Data Manager - Representantes</title>
    <link rel="icon" href="{{ asset('css/feyalegria.ico') }}">
    
    <script>
        // CONFIGURACIÓN PARA LARAVEL
        var phpLoggedIn = {{ Auth::check() ? 'true' : 'false' }};
        var BACKEND_URL = '{{ url("/api") }}/';
    </script>
    
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jquery/3.4.0/jquery.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jquery-validate/1.19.1/jquery.validate.min.js"></script>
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
                <a href="{{ url('/representantes') }}" class="activo">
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
                    <a href="#" class="opcion-busqueda" data-tipo="por-alumno">
                        <i class="fas fa-user-graduate"></i> Por Alumno Representado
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
            <h1>Datos de los Representantes</h1>
            <div class="user-info">
                <span>Bienvenido, {{ $username }}</span>
            </div>
        </div>

        <div id="barra-herramientas">
            @can('crear')
            <button id="btnAbrirFormulario" class="boton primario">
                <i class="fas fa-user-plus"></i> Agregar Representante
            </button>
            @endcan
            
            <div class="contador-representantes">
                <span id="contador-representantes">0 representantes</span>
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
                            <th width="120">Teléfono</th>
                            <th width="200">Acciones</th>
                        </tr>
                    </thead>
                    <tbody id="tablaDatos">
                        </tbody>
                </table>
            </div>

            <div id="descarga">
                <div id="busqueda-activa"></div>
            </div>
        </div>
    </div>
</div>

<div id="formulario" class="modal">
    <div class="modal-content">
        <span class="close">&times;</span>
        <h2 class="titulo-formulario">
            <i class="fas fa-user-friends"></i>
            <span id="titulo-accion">Agregar Nuevo Representante</span>
        </h2>
        
        <form id="frmrepresentantes" enctype="multipart/form-data">
            <input type="hidden" name="id_representante" id="id_representante" value="-1">
            
            <div class="seccion-formulario">
                <h3 class="titulo-seccion">
                    <i class="fas fa-id-card"></i> Información Personal
                </h3>
                <div class="form-row">
                    <div class="form-group">
                        <label for="nombre">
                            <i class="fas fa-signature"></i> Nombres:
                        </label>
                        <input type="text" name="nombre" id="nombre" required pattern="[A-Za-záéíóúÁÉÍÓÚñÑ\s]{3,50}" placeholder="Ej: Juan David" title="Ingrese un nombre válido">
                    </div>
                    <div class="form-group">
                        <label for="apellido">
                            <i class="fas fa-signature"></i> Apellidos:
                        </label>
                        <input type="text" name="apellido" id="apellido" required pattern="[A-Za-záéíóúÁÉÍÓÚñÑ\s]{3,50}" placeholder="Ej: González Pérez" title="Ingrese un apellido válido">
                    </div>
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label for="cedula_representante">
                            <i class="fas fa-id-card"></i> Cédula:
                        </label>
                        <input type="text" name="cedula_representante" id="cedula_representante" required pattern="[0-9]{8,10}" placeholder="Ej: 12345678" title="Ingrese una cédula válida">
                    </div>
                    <div class="form-group">
                        <label for="genero_representante">
                            <i class="fas fa-venus-mars"></i> Género:
                        </label>
                        <select name="genero_representante" id="genero_representante" required>
                            <option value="Masculino">Masculino</option>
                            <option value="Femenino">Femenino</option>
                        </select>
                    </div>
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label for="fecha_de_nacimiento_representante">
                            <i class="fas fa-birthday-cake"></i> Fecha Nacimiento:
                        </label>
                        <input type="date" name="fecha_de_nacimiento_representante" id="fecha_de_nacimiento_representante" required>
                    </div>
                    <div class="form-group">
                        <label for="nacionalidad_representante">
                            <i class="fas fa-flag"></i> Nacionalidad:
                        </label>
                        <input type="text" name="nacionalidad_representante" id="nacionalidad_representante" required 
                        pattern="[A-Za-záéíóúÁÉÍÓÚñÑ\s]{3,50}"
                        placeholder="Ej: Venezolano" title="Ingrese una nacionalidad válida"
                        value="" autocomplete="off">
                    </div>
                </div>
            </div>
            
            <div class="seccion-formulario">
                <h3 class="titulo-seccion">
                    <i class="fas fa-address-book"></i> Información de Contacto
                </h3>
                <div class="form-row">
                    <div class="form-group">
                        <label for="email_representante">
                            <i class="fas fa-envelope"></i> Email/Red Social:
                        </label>
                        <input type="text" name="email_representante" id="email_representante" required 
                        pattern="^[^@\s]+@[^@\s]+\.[^@\s]+$|^@[a-zA-Z0-9_\-\.]+$"
                        placeholder="Ej: ejemplo@correo.com o @usuario_instagram"
                        title="Ingrese un email válido o nombre de usuario de red social (que comience con @)">
                    </div>
                    <div class="form-group">
                        <label for="telefono_representante">
                            <i class="fas fa-phone"></i> Teléfono:
                        </label>
                        <input type="tel" name="telefono_representante" id="telefono_representante" required 
                        placeholder="Ej: +58 412-5551234"
                        pattern="[\d\s\-\+\(\)]{8,20}"
                        title="Número telefónico (8-20 dígitos): acepta formatos de toda Latinoamérica">
                    </div>
                </div>
                
                <div class="form-group">
                    <label for="direccion_representante">
                        <i class="fas fa-map-marker-alt"></i> Dirección:
                    </label>
                    <input type="text" name="direccion_representante" id="direccion_representante" required 
                           maxlength="200"
                           placeholder="Ej: Av. Principal, casa #123" title="Ingrese una dirección válida"> 
                </div>
            </div>
            
            <div class="seccion-formulario">
                <h3 class="titulo-seccion">
                    <i class="fas fa-camera"></i> Fotografía
                </h3>
                <div class="form-group">
                    <label for="foto_representante">
                        <i class="fas fa-image"></i> Foto del Representante:
                    </label>
                    <div class="foto-container">
                        <input type="file" name="foto_representante" id="foto_representante" accept="image/*">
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

<div id="contenedor-alertas"></div>

<footer class="footer">
    <p>Universidad:</p> 
    <img src="{{ asset('css/uptma_b.png') }}" title="Universidad Politecnica Territorial de Maracaibo">
    <p>Grupo de proyecto:</p>
    <img src="{{ asset('css/Imagen1.png') }}" title="Logo Grupo 1">
</footer>

<script src="{{ asset('js/app2.js') }}"></script>

<div id="notificacion-exito" class="notificacion-exito">
    <div class="circulo-exito">
        <div class="flecha-exito">
            <svg viewBox="0 0 24 24">
                <path class="check-path" d="M5 12l5 5l9-13"/>
            </svg>
        </div>
    </div>
    <p class="mensaje-exito">Representante agregado con éxito</p>
</div>
<div id="overlay-notificacion"></div>

<div id="notificacion-eliminacion" class="notificacion-eliminacion">
    <div class="circulo-eliminacion">
        <div class="flecha-eliminacion">
            <svg viewBox="0 0 24 24">
                <path class="check-path-eliminacion" d="M5 12l5 5l9-13"/>
            </svg>
        </div>
    </div>
    <p class="mensaje-eliminacion">Representante eliminado con éxito</p>
</div>

<div id="overlay-eliminacion"></div>

@if(session('bienvenida'))
<script>
    document.addEventListener('DOMContentLoaded', function() {
        const notificacion = document.getElementById('notificacion-exito');
        const overlay = document.getElementById('overlay-notificacion');
        const mensaje = document.querySelector('.mensaje-exito');
        const circulo = document.querySelector('.circulo-exito');
        
        if (notificacion && overlay && mensaje) {
            mensaje.textContent = "{{ session('bienvenida') }}";
            mensaje.style.fontWeight = "bold";
            notificacion.style.display = 'block';
            overlay.style.display = 'block';
            
            if (circulo) {
                circulo.style.animation = 'none';
                circulo.offsetHeight; /* trigger reflow */
                circulo.style.animation = 'escalaCirculo 0.5s ease';
            }
            
            setTimeout(() => {
                notificacion.style.display = 'none';
                overlay.style.display = 'none';
            }, 3000);
        }
    });
</script>
@endif

</body>
</html>