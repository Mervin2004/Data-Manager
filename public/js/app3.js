class TemporizadorSesion {
    constructor() {
        this.tiempoInactivo = 0;
        this.tiempoMaximoInactivo = 5 * 60 * 1000; // 5 minutos total
        this.tiempoAlerta = 4 * 60 * 1000; 
        this.alertaMostrada = false;
        this.tiempoRestante = 1 * 60; 
        this.ultimoPing = Date.now();
        this.intervaloPing = 25 * 1000;
        this.verificacionServidor = 30 * 1000;
        // SINGLETON: Evitar múltiples instancias
        if (window.temporizadorSesion) {
            return window.temporizadorSesion;
        }
        window.temporizadorSesion = this;
        
        // GESTIÓN DE EVENT LISTENERS
        this.eventListeners = [];
        this.intervalId = null;
        this.pingIntervalId = null;
        this.servidorIntervalId = null;
        
        this.iniciarTemporizador();
        this.iniciarPingServidor();
        this.verificarSesionAlCargar();
        this.configurarVisibilityChange();
        this.configurarStorageSync();
    }
    // Detectar cuando la pestaña se vuelve visible
    configurarVisibilityChange() {
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) {
                console.log('Pestaña visible - verificando sesión...');
                // La pestaña se volvió visible, verificar sesión inmediatamente
                this.verificarSesionServidor(true);
            }
        });
    }
    
    // Sincronizar entre pestañas
    configurarStorageSync() {
        window.addEventListener('storage', (e) => {
            if (e.key === 'ultimaActividad' && e.newValue) {
                console.log('Sincronizando actividad desde otra pestaña');
                this.reiniciarTemporizador();
            }
        });
    }
    
    iniciarTemporizador() {
        this.limpiarEventListeners();
        
        // TODOS los eventos de interacción cuentan como actividad
        const eventos = [
            'click', 'keydown', 'keypress', 'keyup',
            'scroll', 'touchstart', 'touchmove', 'touchend', 'submit', 'input',
            'change', 'focus', 'blur', 'resize', 'mouseenter', 'mouseleave',
            'drag', 'drop', 'contextmenu', 'wheel'
        ];
        
        this.eventListeners = eventos.map(evento => {
            const handler = () => {
                this.reiniciarTemporizador();
            };
            document.addEventListener(evento, handler, { passive: true });
            return { evento, handler };
        });
        
        // Temporizador principal más preciso
        this.intervalId = setInterval(() => {
            this.verificarSesion();
        }, 1000);
        
        // Verificación periódica con el servidor
        this.servidorIntervalId = setInterval(() => {
            this.verificarSesionServidor(false);
        }, this.verificacionServidor);
    }
    
    // MÉTODO NUEVO: Ping al servidor para mantener sesión activa
    iniciarPingServidor() {
        this.pingIntervalId = setInterval(() => {
            if (this.usuarioEstaAutenticado()) {
                this.actualizarActividadServidor();
            }
        }, this.intervaloPing);
    }
    
    // MÉTODO NUEVO: Actualizar actividad en el servidor
    async actualizarActividadServidor() {
        try {
            // CAMBIO: Apuntar a la ruta Laravel '/check-session'
            await fetch('/check-session?' + new URLSearchParams({ 
    activity: '1',
    _: Date.now()
}), {
                method: 'GET',
                headers: { 'Cache-Control': 'no-cache', 'Pragma': 'no-cache' }
            });
            this.ultimoPing = Date.now();
        } catch (error) {
            console.warn('Error en ping servidor:', error);
        }
    }
    
    // Verificar sesión en servidor
    async verificarSesionServidor(forzar = false) {
        const tiempoDesdeUltimaVerificacion = Date.now() - this.ultimoPing;
        if (!forzar && tiempoDesdeUltimaVerificacion < 20000) return;
        
        try {
            // CAMBIO: Apuntar a la ruta Laravel '/check-session'
            const response = await fetch('/check-session?' + new URLSearchParams({
    _: Date.now() 
}), {
                method: 'GET',
                headers: { 'Cache-Control': 'no-cache', 'Pragma': 'no-cache' },
                credentials: 'same-origin'
            });
            
            if (!response.ok) throw new Error('Error en respuesta del servidor');
            
            const data = await response.json();
            
            if (!data.activa) {
                console.log('Sesión cerrada por servidor:', data.mensaje);
                this.cerrarSesion();
            } else {
                this.ultimoPing = Date.now();
                if (data.tiempo_transcurrido) {
                    this.tiempoInactivo = data.tiempo_transcurrido * 1000;
                    if (data.tiempo_restante && data.tiempo_restante <= 60 && !this.alertaMostrada) {
                        this.tiempoRestante = data.tiempo_restante;
                        this.mostrarAlerta();
                        this.alertaMostrada = true;
                    }
                }
            }
        } catch (error) {
            console.error('Error verificando sesión:', error);
        }
    }
    
    limpiarEventListeners() {
        if (this.eventListeners) {
            this.eventListeners.forEach(({ evento, handler }) => {
                document.removeEventListener(evento, handler);
            });
            this.eventListeners = [];
        }
        
        [this.intervalId, this.pingIntervalId, this.servidorIntervalId].forEach(id => {
            if (id) clearInterval(id);
        });
        
        this.intervalId = null;
        this.pingIntervalId = null;
        this.servidorIntervalId = null;
    }
    
    reiniciarTemporizador() {
        this.tiempoInactivo = 0;
        this.alertaMostrada = false;
        this.tiempoRestante = 1 * 60;
        
        this.quitarAlerta();
        
        // SOLO guardar actividad si el usuario está autenticado
        if (this.usuarioEstaAutenticado()) {
            const ahora = Date.now();
            localStorage.setItem('ultimaActividad', ahora.toString());
            
            // Actualizar en servidor también
            this.actualizarActividadServidor();
        }
    }
    
    usuarioEstaAutenticado() {
    // Verificar de múltiples formas más robustas
    const tieneClaseLoggedIn = document.body.classList.contains('loggedin');
    const variablePHPLoggedIn = typeof phpLoggedIn !== 'undefined' && phpLoggedIn === true;
    
    // Verificar también si estamos en página de login
    const enPaginaLogin = window.location.pathname.includes('login.php') || 
                         window.location.pathname.includes('sesion_expirada.php');
    
    return tieneClaseLoggedIn && variablePHPLoggedIn && !enPaginaLogin;
    }
    
    verificarSesion() {
        // Solo verificar si el usuario está autenticado
        if (!this.usuarioEstaAutenticado()) {
            return;
        }
        
        // Cuenta inactividad continuamente, incluso cuando no está en la página
        this.tiempoInactivo += 1000;
        
        // Verificar inactividad local
        if (this.tiempoInactivo >= this.tiempoMaximoInactivo) {
            this.cerrarSesion();
            return;
        }
        
        if (this.alertaMostrada) {
            this.tiempoRestante = Math.max(0, this.tiempoRestante - 1);
            this.actualizarTiempoRestante();
            
            // Si se acaba el tiempo de la alerta, cerrar sesión
            if (this.tiempoRestante === 0) {
                this.cerrarSesion();
                return;
            }
        }
        
        if (this.tiempoInactivo >= this.tiempoAlerta && !this.alertaMostrada) {
            this.mostrarAlerta();
            this.alertaMostrada = true;
            this.tiempoRestante = 60; // 1 minuto para cerrar sesión
        }
        
        // Verificar inactividad entre pestañas
        this.verificarInactividadEntrePestanas();
    }
    
    // Verificar inactividad entre pestañas
    verificarInactividadEntrePestanas() {
        const ultimaActividad = localStorage.getItem('ultimaActividad');
        
        if (ultimaActividad) {
            const tiempoTranscurridoGlobal = Date.now() - parseInt(ultimaActividad);
            
            // Si el tiempo global supera el máximo, cerrar sesión
            if (tiempoTranscurridoGlobal > this.tiempoMaximoInactivo) {
                console.log('Sesión expirada por inactividad entre pestañas');
                this.cerrarSesion();
                return;
            }
            
            // Sincronizar con el tiempo global si es mayor
            if (tiempoTranscurridoGlobal > this.tiempoInactivo) {
                this.tiempoInactivo = tiempoTranscurridoGlobal;
            }
        }
    }
    
    verificarSesionAlCargar() {
    // SOLO verificar si el usuario está autenticado
    if (!this.usuarioEstaAutenticado()) {
        return;
    }
    
    const ultimaActividad = localStorage.getItem('ultimaActividad');
    
    if (ultimaActividad) {
        const tiempoTranscurrido = Date.now() - parseInt(ultimaActividad);
        const tiempoMaximo = 5 * 60 * 1000; // 5 minutos
        
        // RESETEO CRÍTICO: Si la sesión expiró completamente, limpiar todo
        if (tiempoTranscurrido > tiempoMaximo) {
            console.log('Sesión anterior expirada - limpiando datos...');
            localStorage.removeItem('ultimaActividad');
            sessionStorage.removeItem('formularioTemporalAlumnos');
            return; // No redirigir inmediatamente, dejar que PHP maneje la sesión
        }
        
        // Si hay actividad reciente, reiniciar el temporizador
        this.reiniciarTemporizador();
    } else {
        // Primera vez que carga, iniciar temporizador
        this.reiniciarTemporizador();
    }
    
    // Verificar con el servidor después de un breve delay
    setTimeout(() => {
        this.verificarSesionServidor(true);
    }, 2000);
}
    
    mostrarAlerta() {
    if (document.getElementById('alerta-inactividad')) {
        return;
    }

    this.tiempoRestante = 1 * 60;
    
    const alerta = document.createElement('div');
    alerta.id = 'alerta-inactividad';
    alerta.innerHTML = `
        <div class="alerta-icono">⏰</div>
        <strong class="alerta-titulo">SESIÓN POR EXPIRAR</strong>
        <div class="alerta-mensaje">
            Tu sesión se cerrará automáticamente en<br>
            <strong class="alerta-tiempo" id="tiempo-restante">1:00</strong><br>
            debido a inactividad.
        </div>
        <div class="alerta-instruccion">
            Para mantener tu sesión activa, presiona el botón "Continuar"
        </div>
        <button id="btn-continuar-sesion" class="btn-continuar">
            <span>Continuar</span>
            <div class="btn-shine"></div>
        </button>
    `;
        
        document.body.appendChild(alerta);
        
        const overlay = document.createElement('div');
        overlay.id = 'overlay-inactividad';
        document.body.appendChild(overlay);
        
        // Configurar evento del botón y animaciones
        const btnContinuar = document.getElementById('btn-continuar-sesion');
        
        btnContinuar.addEventListener('click', () => {
            this.reiniciarTemporizador();
        });
        
        // Animación al hacer hover
        btnContinuar.addEventListener('mouseenter', function() {
        this.style.transform = 'scale(1.05)';
        this.style.boxShadow = '0 6px 20px rgba(0,0,0,0.3)';
        this.style.background = 'linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%)';
        this.style.color = '#000000'; // Texto negro en hover
        this.querySelector('span').style.color = '#000000'; // Asegurar que el span también sea negro
    });

    btnContinuar.addEventListener('mouseleave', function() {
        this.style.transform = 'scale(1)';
        this.style.boxShadow = '0 4px 15px rgba(0,0,0,0.2)';
        this.style.background = ''; // Volver al estilo original
        this.style.color = ''; // Volver al color original del texto
        this.querySelector('span').style.color = ''; // Restaurar color del span
    });
    
    // Efecto de brillo al hacer hover
    btnContinuar.addEventListener('mouseenter', function() {
        const shine = this.querySelector('.btn-shine');
        shine.style.left = '100%';
        setTimeout(() => {
            shine.style.transition = 'none';
            shine.style.left = '-100%';
            setTimeout(() => {
                shine.style.transition = 'left 0.5s ease';
            }, 50);
        }, 500);
    });
}
    
    actualizarTiempoRestante() {
    const tiempoElement = document.getElementById('tiempo-restante');
    if (tiempoElement) {
        
        const minutos = Math.floor(this.tiempoRestante / 60);
        const segundos = this.tiempoRestante % 60;
        
        // Asegurar que muestre formato MM:SS
        tiempoElement.textContent = minutos + ':' + segundos.toString().padStart(2, '0');
        
        // AJUSTAR LOS UMBRALES
        if (this.tiempoRestante <= 60) { // 1 minuto o menos
            tiempoElement.style.color = '#ff6b6b';
            tiempoElement.style.animation = 'pulse 0.5s infinite alternate';
        } else if (this.tiempoRestante <= 30) { // 30 segundos o menos
            tiempoElement.style.color = '#ff0000';
            tiempoElement.style.animation = 'pulse 0.3s infinite alternate';
        } else {
            tiempoElement.style.color = ''; // Color normal
            tiempoElement.style.animation = '';
        }
    }
}
    
    quitarAlerta() {
        const alerta = document.getElementById('alerta-inactividad');
        const overlay = document.getElementById('overlay-inactividad');
        
        if (alerta) {
            alerta.remove();
        }
        if (overlay) {
            overlay.remove();
        }
    }
    
    cerrarSesion() {
        console.log('Cerrando sesión por inactividad...');
        this.quitarAlerta();
        this.guardarDatosTemporales();
        
        // REDIRIGIR DIRECTAMENTE SIN PREGUNTAR
        this.redirigirALogin();
    }
    
    redirigirALogin() {
        console.log('Redirigiendo por inactividad...');
        
        localStorage.removeItem('ultimaActividad');
        sessionStorage.removeItem('formularioTemporalAlumnos');
        
        window.location.href = '/sesion-expirada';
    }
    
    guardarDatosTemporales() {
        const formulario = document.getElementById('frmalumnos');
        if (formulario) {
            const formData = new FormData(formulario);
            const datos = {};
            for (let [key, value] of formData.entries()) {
                if (key !== 'foto' && value !== '') {
                    datos[key] = value;
                }
            }
            if (Object.keys(datos).length > 0) {
                sessionStorage.setItem('formularioTemporalAlumnos', JSON.stringify(datos));
            }
        }
    }
    
    destruir() {
        this.limpiarEventListeners();
        window.temporizadorSesion = null;
    }
}

// Iniciar el temporizador cuando la página cargue
document.addEventListener('DOMContentLoaded', function() {
    new TemporizadorSesion();
    
    // Restaurar datos del formulario si existen
    const datosTemporales = sessionStorage.getItem('formularioTemporalAlumnos');
    if (datosTemporales) {
        try {
            const datos = JSON.parse(datosTemporales);
            const formulario = document.getElementById('frmalumnos');
            if (formulario) {
                Object.keys(datos).forEach(key => {
                    const campo = formulario.querySelector('[name="' + key + '"]');
                    if (campo) {
                        campo.value = datos[key];
                    }
                });
            }
            sessionStorage.removeItem('formularioTemporalAlumnos');
        } catch (e) {
            console.error('Error al restaurar datos temporales:', e);
        }
    }
});

// Guardar actividad cuando se cierre la pestaña/ventana
window.addEventListener('beforeunload', function() {
    // Solo guardar si el usuario está autenticado
    if (document.body.classList.contains('loggedin')) {
        localStorage.setItem('ultimaActividad', Date.now().toString());
    }
});

// Capturar la tabla, los elementos del formulario
const URLbase = "/api/alumnos/"; 
const URLbase2 = "/api/representantes/"; 
const URLfotos = "/fotos/";
let datosAlumnosLocal = [];
const $tablaDatos=document.getElementById("tablaDatos")
const $invisible_table=document.getElementById("invisible_table")
const $parentesco=document.getElementById("parentesco")
const $nombres=document.getElementById("nombres")
const $apellidos=document.getElementById("apellidos")
const $cedula_alumno=document.getElementById("cedula_alumno")
const $email=document.getElementById("email")
const $telefono=document.getElementById("telefono")
const $genero=document.getElementById("genero")
const $fecha_de_nacimiento=document.getElementById("fecha_de_nacimiento")
const $peso=document.getElementById("peso")
const $altura=document.getElementById("altura")
const $talla=document.getElementById("talla")
const $direccion=document.getElementById("direccion")
const $grado=document.getElementById("grado")
const $etnia=document.getElementById("etnia")
const $discapacidad=document.getElementById("discapacidad")
const $fecha_de_ingreso=document.getElementById("fecha_de_ingreso")
const $nacionalidad=document.getElementById("nacionalidad")
const $estado_donde_nacio=document.getElementById("estado_donde_nacio")
const $municipio_donde_nacio=document.getElementById("municipio_donde_nacio")
const $estado_donde_vive_actualmente=document.getElementById("estado_donde_vive_actualmente")
const $municipio_donde_vive_actualmente=document.getElementById("municipio_donde_vive_actualmente")
const $id_alumno=document.getElementById("id_alumno") // este es el input oculto
const $foto=document.getElementById("foto")
const $promedio=document.getElementById("promedio")
const $id_representante=document.getElementById("id_representante")
const $btnOk=document.getElementById("btnOk")
const $btnCancelar=document.getElementById("btnCancelar")
const $imgDefault=document.getElementById("imgDefault")
const $frmalumnos=document.getElementById("frmalumnos")

function getClasePromedio(promedio) {
    const num = parseFloat(promedio) || 0;
    if (num >= 18) return 'promedio-excelente';
    if (num >= 15) return 'promedio-bueno';
    if (num >= 10) return 'promedio-regular';
    return 'promedio-bajo';
}

const cargarAlumnos = () => {
    fetch(URLbase)
    .then(resultado => resultado.json())
    .then(datos => {
        // --- ESTA ES LA LÍNEA QUE FALTABA ---
        datosAlumnosLocal = datos; // Guardamos los datos en la variable global
        // ------------------------------------
        
        llenarTablaConAnimacion(datos);
        llenarTablaInvisible(datos);
    })
    .catch(error => {
        console.error('Error al cargar alumnos:', error);
    });
}

const cargarAlumnosTablaInvisible = () => {
    fetch(URLbase)
    .then(resultado => resultado.json())
    .then(datos => {
        llenarTablaInvisible(datos)
    })
    .catch(error => { console.error(error); });
}

// Se carga en el select todos los representantes para que el usuario pueda seleccionar uno
const cargarRepresentantes = () => {
    fetch(URLbase2)
    .then(resultado => {
        if (!resultado.ok) throw new Error("Error cargando representantes");
        return resultado.json();
    })
    .then(datos => {
        llenarSelect(datos);
    })
    .catch(error => {
        console.error("Error en representantes:", error);
    });
}

const llenarSelect = (datos) => {
    let acum = '<option value="">Seleccione un representante...</option>';
    datos.forEach(d => {
        // Formato: "Apellido, Nombre - C.I. X.XXX.XXX"
        const nombreCompleto = `${d.apellido}, ${d.nombre}`;
        const cedulaFormateada = formatearCedula(d.cedula_representante);
        acum += `<option value="${d.id_representante}" title="${nombreCompleto} - C.I. ${cedulaFormateada}">
                   ${nombreCompleto} - C.I. ${cedulaFormateada}
                </option>`;
    })
    $id_representante.innerHTML = acum;
}

// Función auxiliar para formatear cédula 
function formatearCedula(cedula) {
    if (!cedula) return '';
    // Ejemplo: convertir "12345678" en "12.345.678"
    return cedula.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function llenarTablaConAnimacion(datos) {
    let acum = "";
    datos.forEach(d => {
        // Manejo seguro del promedio
        const promedioNumero = parseFloat(d.promedio) || 0;
        const promedioFormateado = promedioNumero.toFixed(2);
        const clasePromedio = getClasePromedio(promedioNumero);
        
        acum += `<tr data-id=${d.id_alumno} class="fila-nueva"> 
            <td><img src="${URLfotos + d.foto}" class="fotico"></td>
            <td>${d.nombres}</td>
            <td>${d.apellidos}</td>
            <td>${d.cedula_alumno}</td>
            <td class="${clasePromedio}">${promedioFormateado}</td>
            <td>${d.grado}</td>
            <td>
                <button class="mostrar-detalle btnAccion"><i class="fas fa-eye"></i> Detalles</button>
                <button class="btnEditar btnAccion" title="Editar a ${d.nombres}"><i class="fas fa-pencil-alt"></i> Editar</button>
                <button class="btnBorrar btnAccion" title="Borrar a ${d.nombres}"><i class="fas fa-trash"></i> Borrar</button>
            </td>
        </tr>
        <tr class="detalle">
            <td colspan="7">
                <div class="detalle-contenido">
                    <div class="detalle-alumno">
                        <h3><i class="fas fa-user-graduate"></i> Información del Alumno</h3>
                        <div class="detalle-grid">
                            <div class="detalle-item"><strong>Email/Red Social:</strong> ${d.email}</div>
                            <div class="detalle-item"><strong>Teléfono:</strong> ${d.telefono}</div>
                            <div class="detalle-item"><strong>Género:</strong> ${d.genero}</div>
                            <div class="detalle-item"><strong>Fecha Nacimiento:</strong> ${d.fecha_de_nacimiento}</div>
                            <div class="detalle-item"><strong>Peso:</strong> ${d.peso}</div>
                            <div class="detalle-item"><strong>Altura:</strong> ${d.altura}</div>
                            <div class="detalle-item"><strong>Talla:</strong> ${d.talla}</div>
                            <div class="detalle-item"><strong>Etnia:</strong> ${d.etnia}</div>
                            <div class="detalle-item"><strong>Discapacidad/Enfermedad:</strong> ${d.discapacidad}</div>
                            <div class="detalle-item"><strong>Fecha Ingreso:</strong> ${d.fecha_de_ingreso}</div>
                            <div class="detalle-item"><strong>Nacionalidad:</strong> ${d.nacionalidad}</div>
                        </div>
                    </div>
                    <div class="detalle-ubicacion">
                        <h3><i class="fas fa-map-marker-alt"></i> Ubicación</h3>
                        <div class="detalle-grid">
                            <div class="detalle-item"><strong>Dirección:</strong> ${d.direccion}</div>
                            <div class="detalle-item"><strong>Estado Nacimiento:</strong> ${d.estado_donde_nacio}</div>
                            <div class="detalle-item"><strong>Municipio Nacimiento:</strong> ${d.municipio_donde_nacio}</div>
                            <div class="detalle-item"><strong>Estado Actual:</strong> ${d.estado_donde_vive_actualmente}</div>
                            <div class="detalle-item"><strong>Municipio Actual:</strong> ${d.municipio_donde_vive_actualmente}</div>
                        </div>
                    </div>
                    </div>
            </td>
        </tr>`;
    });
    $tablaDatos.innerHTML = acum;
    agregarEventosMostrarDetalle();
}

const agregarEventosMostrarDetalle = () => {
    const botonesMostrarDetalle = document.querySelectorAll(".mostrar-detalle");
    
    botonesMostrarDetalle.forEach(boton => {
        boton.addEventListener("click", (e) => {
            const filaDetalle = e.target.closest("tr").nextElementSibling;
            const estabaAbierto = filaDetalle.style.display === "table-row";
            
            // Cerrar todos los detalles primero
            document.querySelectorAll(".detalle").forEach(detalle => {
                detalle.style.display = "none";
            });
            
            // Si el detalle clickeado NO estaba abierto, lo mostramos
            if (!estabaAbierto) {
                filaDetalle.style.display = "table-row";
            }
        });
    });
};

const llenarTablaInvisible = (datos) =>{
    let acum="", fila=1
    datos.forEach(d => {
        acum+=`<tr data-id=${d.id_alumno}> 
        <td>${fila}</td> 
        <td>${d.nombres}</td>
        <td>${d.apellidos}</td>
        <td>${d.cedula_alumno}</td>
        <td>${d.email}</td>
        <td>${d.telefono}</td>
        <td>${d.parentesco}</td>
        <td>${d.genero}</td>
        <td>${d.fecha_de_nacimiento}</td>
        <td>${d.peso}</td>
        <td>${d.altura}</td>
        <td>${d.talla}</td>
        <td>${d.direccion}</td>
        <td>${d.grado}</td>
        <td>${d.etnia}</td>
        <td>${d.discapacidad}</td>
        <td>${d.fecha_de_ingreso}</td>
        <td>${d.nacionalidad}</td>
        <td>${d.estado_donde_nacio}</td>
        <td>${d.municipio_donde_nacio}</td> 
        <td>${d.estado_donde_vive_actualmente}</td>
        <td>${d.municipio_donde_vive_actualmente}</td>
        <td>${d.promedio || 0.00}</td>
        </tr>`
        fila++
    })
    $invisible_table.innerHTML=acum
}

const modal = document.getElementById("formulario");
const btnAbrirFormulario = document.getElementById("btnAbrirFormulario");
const span = document.getElementsByClassName("close")[0];

btnAbrirFormulario.onclick = function() {
    modal.style.display = "block";
    limpiarFormulario();
}

span.onclick = function() {
    modal.style.display = "none";
    limpiarFormulario();
}

window.onclick = function(event) {
    if (event.target == modal) {
        modal.style.display = "none";
        limpiarFormulario();
    }
}

// EVENTO UNIFICADO PARA EDITAR Y ELIMINAR
$tablaDatos.addEventListener("click", (e) => {
    const fila = e.target.closest('tr[data-id]');
    if (!fila) return;
    
    const id_alumno = fila.dataset.id;
    const quiereBorrar = e.target.classList.contains('btnBorrar') || e.target.closest('.btnBorrar');
    const quiereEditar = e.target.classList.contains('btnEditar') || e.target.closest('.btnEditar');
    
    // Para EDITAR
    if(quiereEditar && id_alumno){
        console.log('Editando alumno ID:', id_alumno);
        
        fetch(URLbase+"id/"+id_alumno,{method:"GET"})
        .then(resultado => {
            return resultado.json();
        })
        .then(datos =>{
            mostrarDatosAlumnoEnFormulario(datos);
            modal.style.display = "block";
        })
        .catch(error => {
            console.error('Error al cargar datos para editar:', error);
            alert('Error al cargar los datos del alumno');
        });
    }
    
    // Para BORRAR - LLAMAR DIRECTAMENTE A LA FUNCIÓN GLOBAL
    if(quiereBorrar && id_alumno){
        const nombre = fila.cells[1]?.textContent || '';
        eliminarAlumno(id_alumno, nombre); // Esta llama a la función GLOBAL
    }
});

// FUNCIÓN UNIFICADA PARA ELIMINAR - VERSIÓN CORREGIDA
function eliminarAlumno(id, nombre = '') {
    const confirmacion = confirm(`¿Estás seguro de que deseas eliminar ${nombre ? 'a ' + nombre : 'este alumno'}?`);
    
    if (!confirmacion) {
        return;
    }
    
    // 1. Encontrar y animar la fila
    const fila = document.querySelector(`tr[data-id="${id}"]`);
    const filaDetalle = fila ? fila.nextElementSibling : null;
    
    if (fila) {
        // Aplicar animación de desvanecimiento
        fila.style.transition = 'all 0.5s ease';
        fila.style.opacity = '0';
        fila.style.transform = 'translateX(-100%)';
        
        if (filaDetalle && filaDetalle.classList.contains('detalle')) {
            filaDetalle.style.transition = 'all 0.5s ease';
            filaDetalle.style.opacity = '0';
            filaDetalle.style.transform = 'translateX(-100%)';
        }
    }
    
    // 2. Hacer la petición DELETE al servidor
    fetch(URLbase + id, { method: "DELETE" })
    .then(resultado => {
        if (!resultado.ok) {
            throw new Error('Error en la respuesta del servidor');
        }
        return resultado.json();
    })
    .then(datos => {
        console.log('Eliminado:', datos);
        
        // 3. Remover del DOM después de la animación
        setTimeout(() => {
            if (fila && fila.parentNode) {
                fila.parentNode.removeChild(fila);
            }
            if (filaDetalle && filaDetalle.parentNode) {
                filaDetalle.parentNode.removeChild(filaDetalle);
            }
            
            // 4. Actualizar contador (VERSIÓN SIMPLIFICADA)
            const filasActuales = document.querySelectorAll('#tablaDatos tr[data-id]');
            const contador = document.getElementById('contador-alumnos');
            if (contador) {
                contador.textContent = filasActuales.length === 1 ? '1 Estudiante' : `${filasActuales.length} Estudiantes`;
            }
            
            // 5. MOSTRAR NOTIFICACIÓN DE ÉXITO
            console.log('🔄 Llamando a mostrarNotificacionEliminacion...');
            mostrarNotificacionEliminacion();
            
            // 6. Recargar tabla invisible para exportaciones
            cargarAlumnosTablaInvisible();
            
        }, 500);
    })
    .catch(error => {
        console.error('Error al eliminar:', error);
        alert('Error al eliminar el alumno: ' + error.message);
        
        // Revertir animación si hay error
        if (fila) {
            fila.style.opacity = '1';
            fila.style.transform = 'translateX(0)';
        }
        if (filaDetalle) {
            filaDetalle.style.opacity = '1';
            filaDetalle.style.transform = 'translateX(0)';
        }
    });
}

// MOSTRAR NOTIFICACIÓN DE ELIMINACIÓN
function mostrarNotificacionEliminacion() {
    console.log('✅ Mostrando notificación de eliminación...');
    
    const notificacion = document.getElementById('notificacion-eliminacion');
    const overlay = document.getElementById('overlay-eliminacion');
    
    if (!notificacion || !overlay) {
        console.error('❌ Elementos de notificación no encontrados');
        alert('Alumno eliminado con éxito');
        return;
    }
    
    // USAR CLASES EN LUGAR DE style.display
    notificacion.classList.add('mostrar');
    overlay.classList.add('mostrar');
    
    // Aplicar efecto de pulso (ya está en los estilos CSS)
    const circulo = notificacion.querySelector('.circulo-eliminacion');
    if (circulo) {
        // Mantén la animación roja para diferenciar del éxito
        circulo.style.animation = 'escalaCirculo 0.5s ease, pulseRojo 0.5s ease 0.5s';
    }
    
    // Ocultar después de 3 segundos
    setTimeout(() => {
        notificacion.classList.remove('mostrar');
        overlay.classList.remove('mostrar');
        if (circulo) {
            circulo.style.animation = '';
        }
    }, 3000);
}

function mostrarDatosAlumnoEnFormulario(m){
    $nombres.value=m[0].nombres
    $apellidos.value=m[0].apellidos
    $cedula_alumno.value=m[0].cedula_alumno
    $email.value=m[0].email
    $telefono.value=m[0].telefono
    $genero.value=m[0].genero
    $fecha_de_nacimiento.value=m[0].fecha_de_nacimiento
    $peso.value=m[0].peso
    $altura.value=m[0].altura
    $talla.value=m[0].talla
    $direccion.value=m[0].direccion
    $grado.value=m[0].grado
    $etnia.value=m[0].etnia
    $discapacidad.value=m[0].discapacidad
    $fecha_de_ingreso.value=m[0].fecha_de_ingreso
    $nacionalidad.value=m[0].nacionalidad
    $estado_donde_nacio.value=m[0].estado_donde_nacio
    $municipio_donde_nacio.value=m[0].municipio_donde_nacio
    $estado_donde_vive_actualmente.value=m[0].estado_donde_vive_actualmente
    $municipio_donde_vive_actualmente.value=m[0].municipio_donde_vive_actualmente
    $id_alumno.value=m[0].id_alumno // le colocamos valor a la variable oculta
    $imgDefault.src=URLfotos+m[0].foto
    $promedio.value = m[0].promedio || 0.00;
    $id_representante.value=m[0].id_representante // posicionamos el select
    document.getElementById('parentesco').value = m[0].parentesco || 'Padre/Madre';
    $btnOk.value="Editar"
    $nombres.focus()

    // Actualizar título del formulario
    actualizarTituloFormulario(true);
}

$foto.addEventListener("change",()=>{
    $imgDefault.src=URL.createObjectURL($foto.files[0])
})

// Busca esta sección en app3.js y reemplázala:
$btnOk.addEventListener("click", (e) => {
    e.preventDefault();
    if (!$frmalumnos.reportValidity()) {
        return;
    }

    let datosEnviar = new FormData($frmalumnos);
    let id_alumno = $id_alumno.value;
    // Forzamos la ruta directa sin slash para evitar la redirección que cancela el guardado
    let peticion = "/api/alumnos"; 
    let esEdicion = false;
    
    if(id_alumno > -1){
    peticion = peticion + "/" + id_alumno; 
    esEdicion = true;
    
    datosEnviar.append('_method', 'PUT'); 
}

    // Limpiar errores previos
    limpiarErrores();
    
    // Mostrar indicador de carga (opcional)
    $btnOk.value = "Guardando...";
    $btnOk.disabled = true;
    
    fetch(peticion, { 
        method: "POST", 
        body: datosEnviar 
    })
    .then(async resultado => {
        console.log("Respuesta del servidor:", resultado);
        
        // Intentar leer la respuesta como texto primero para depuración
        const responseText = await resultado.text();
        console.log("Respuesta como texto:", responseText);
        
        if (!resultado.ok) {
            // Intentar parsear como JSON si es posible
            let errorData;
            try {
                errorData = JSON.parse(responseText);
            } catch {
                errorData = { error: responseText || `Error ${resultado.status}: ${resultado.statusText}` };
            }
            throw new Error(JSON.stringify({
                status: resultado.status,
                data: errorData
            }));
        }
        
        // Si llegamos aquí, la respuesta fue exitosa
        try {
            return JSON.parse(responseText);
        } catch {
            return { success: true };
        }
    })
    .then(datos => {
        console.log("Datos recibidos:", datos);
        
        // Seguro de vida: Si no llegaron los datos, el servidor falló silenciosamente
        if (!datos || !datos.alumno) {
            throw new Error("Error de conexión: El alumno no se guardó en la base de datos.");
        }
        
        // Inyectamos al alumno directo en la pantalla para que aparezca al instante
        if (esEdicion) {
            const index = datosAlumnosLocal.findIndex(a => a.id_alumno == datos.alumno.id_alumno);
            if (index !== -1) datosAlumnosLocal[index] = datos.alumno;
        } else {
            datosAlumnosLocal.push(datos.alumno);
        }
        
        // Actualizar ambas tablas sin recargar
        llenarTablaConAnimacion(datosAlumnosLocal);
        llenarTablaInvisible(datosAlumnosLocal);
        
        limpiarFormulario();
        modal.style.display = "none";
        
        mostrarNotificacionExito(esEdicion);
    })
    .catch(error => {
        console.error("Error completo:", error);
        
        try {
            const errorObj = JSON.parse(error.message);
            console.log("Error parseado:", errorObj);
            
            // Verificar si es error 400 (probablemente cédula duplicada)
            if (errorObj.status === 400) {
                const errorMessage = errorObj.data?.error || 
                                   errorObj.data?.message || 
                                   "Cédula duplicada o datos inválidos";
                
                console.log("Mensaje de error:", errorMessage);
                
                // Verificar si el mensaje contiene palabras clave relacionadas con cédula
                const lowerMessage = errorMessage.toLowerCase();
                if (lowerMessage.includes("cédula") || 
                    lowerMessage.includes("cedula") || 
                    lowerMessage.includes("duplicad") || 
                    lowerMessage.includes("ya existe") ||
                    lowerMessage.includes("registrad")) {
                    
                    mostrarErrorCampo($cedula_alumno, "Esta cédula ya está registrada en el sistema");
                    
                    // Mantener el formulario abierto
                    modal.style.display = "block";
                    $cedula_alumno.focus();
                } else {
                    // Otro tipo de error 400
                    alert("Error: " + errorMessage);
                }
            } else {
                // Otro código de error
                alert("Error del servidor: " + errorObj.data?.error || "Error desconocido");
            }
        } catch (parseError) {
            console.error("Error parseando mensaje de error:", parseError);
            alert("Error inesperado: " + error.message);
        }
    })
    .finally(() => {
        // Restaurar botón
        $btnOk.value = esEdicion ? "Editar" : "Agregar";
        $btnOk.disabled = false;
    });
});

// Función para mostrar error en un campo específico
function mostrarErrorCampo(campo, mensaje) {
    // Agregar clase de error al campo
    campo.classList.add('input-error');
    
    // Aplicar animación shake
    campo.style.animation = 'shake 0.5s ease-in-out';
    setTimeout(() => {
        campo.style.animation = '';
    }, 500);
    
    // Crear o actualizar elemento de mensaje de error
    let errorElement = campo.parentNode.querySelector('.error-message');
    if (!errorElement) {
        errorElement = document.createElement('div');
        errorElement.className = 'error-message';
        
        // Insertar después del campo
        campo.parentNode.insertBefore(errorElement, campo.nextSibling);
    }
    
    errorElement.textContent = mensaje;
    errorElement.style.display = 'block';
    
    // Agregar evento para limpiar el error cuando el usuario escriba
    const limpiarError = () => {
        campo.classList.remove('input-error');
        if (errorElement) {
            errorElement.style.display = 'none';
            errorElement.textContent = '';
        }
    };
    
    // Usar evento con una sola ejecución
    campo.addEventListener('input', function limpiarHandler() {
        limpiarError();
        campo.removeEventListener('input', limpiarHandler);
    });
}

// Función para limpiar todos los errores
function limpiarErrores() {
    // Limpiar clases de error
    document.querySelectorAll('.input-error').forEach(element => {
        element.classList.remove('input-error');
    });
    
    // Limpiar mensajes de error (ocultarlos en lugar de eliminarlos)
    document.querySelectorAll('.error-message').forEach(element => {
        element.style.display = 'none';
        element.textContent = '';
    });
}

function actualizarTituloFormulario(esEdicion = false) {
    const titulo = document.getElementById('titulo-accion');
    if (titulo) {
        titulo.textContent = esEdicion ? 'Editar Alumno' : 'Agregar Nuevo Alumno';
    }
}

function limpiarFormulario(){
    console.log("Limpiando formulario...");

    limpiarErrores();
    
    // Limpiar todos los campos del formulario
    $nombres.value = "";
    $apellidos.value = "";
    $cedula_alumno.value = "";
    $email.value = "";
    $telefono.value = "";
    $genero.value = "";
    $fecha_de_nacimiento.value = "";
    $peso.value = "";
    $altura.value = "";
    $talla.value = "";
    $direccion.value = "";
    $grado.value = "";
    $etnia.value = "";
    $discapacidad.value = "";
    $fecha_de_ingreso.value = "";
    $nacionalidad.value = "";
    $estado_donde_nacio.value = "";
    $municipio_donde_nacio.value = "";
    $estado_donde_vive_actualmente.value = "";
    $municipio_donde_vive_actualmente.value = "";
    $foto.value = "";
    $promedio.value = 0.00;
    
    // Restablecer imagen por defecto
    $imgDefault.src = "css/default.png";
    
    // Restablecer valores por defecto
    $id_alumno.value = -1;
    $btnOk.value = "Agregar";
    $id_representante.selectedIndex = 0;
    document.getElementById('parentesco').value = 'Padre/Madre';
    
    // Actualizar título del formulario
    actualizarTituloFormulario(false);
    
    // Enfocar el primer campo
    $nombres.focus();
    
    console.log("Formulario limpiado.");
}

$btnCancelar.addEventListener("click", (e) => {
    e.preventDefault();
    limpiarFormulario();
});

const $btnExportarPrincipal = document.getElementById('btnExportarPrincipal');
const $dropdownExport = document.getElementById('dropdownExport');

$btnExportarPrincipal?.addEventListener('click', function(e) {
    e.stopPropagation();
    $dropdownExport.style.display = $dropdownExport.style.display === 'block' ? 'none' : 'block';
});

document.addEventListener('click', function(e) {
    if (!e.target.closest('#btnExportarPrincipal') && !e.target.closest('.dropdown-content')) {
        $dropdownExport.style.display = 'none';
    }
});

document.getElementById('btnExportarExcel')?.addEventListener('click', async function(e) {
    e.preventDefault();
    $dropdownExport.style.display = 'none';
    
    const tablaDatos = document.getElementById('tablaDatos');
    const filas = tablaDatos.querySelectorAll("tr[data-id]");
    
    if (filas.length === 0) {
        alert('No hay datos para exportar');
        return;
    }
    
    const data = [];
    
    // ENCABEZADOS SIN DATOS DEL REPRESENTANTE
    const headers = [
        "#", "Nombres", "Apellidos", "Cédula Alumno", "Promedio", "Grado",
        "Género", "Fecha Nacimiento", "Email/Red Social", "Teléfono",
        "Peso", "Altura", "Talla", "Etnia", "Discapacidad/Enfermedad",
        "Fecha Ingreso", "Nacionalidad", "Dirección",
        "Estado Nacimiento", "Municipio Nacimiento", 
        "Estado Actual", "Municipio Actual"
    ];
    
    data.push(headers);
    
    // Recorrer alumnos - SIN DATOS DEL REPRESENTANTE
    filas.forEach((row, index) => {
        // Extraer datos del alumno SIN información del representante
        const datos = extraerDatosAlumnoSinRepresentante(row);
        
        // Agregar fila SIN datos del representante
        data.push([
            (index + 1).toString(),
            datos.nombres,
            datos.apellidos,
            datos.cedulaAlumno,
            datos.promedio,
            datos.grado,
            datos.genero,
            datos.fechaNacimiento,
            datos.email,
            datos.telefono,
            datos.peso,
            datos.altura,
            datos.talla,
            datos.etnia,
            datos.discapacidad,
            datos.fechaIngreso,
            datos.nacionalidad,
            datos.direccion,
            datos.estadoNacimiento,
            datos.municipioNacimiento,
            datos.estadoActual,
            datos.municipioActual
        ]);
    });
    
    // Crear y descargar Excel
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(data);
    
    // Ajustar ancho de columnas (22 columnas en lugar de 27)
    const colWidths = [
        {wch: 5},    // #
        {wch: 20},   // Nombres
        {wch: 20},   // Apellidos
        {wch: 15},   // Cédula Alumno
        {wch: 10},   // Promedio
        {wch: 10},   // Grado
        {wch: 10},   // Género
        {wch: 12},   // Fecha Nacimiento
        {wch: 25},   // Email/Red Social
        {wch: 15},   // Teléfono
        {wch: 10},   // Peso
        {wch: 10},   // Altura
        {wch: 8},    // Talla
        {wch: 12},   // Etnia
        {wch: 20},   // Discapacidad/Enfermedad
        {wch: 12},   // Fecha Ingreso
        {wch: 15},   // Nacionalidad
        {wch: 30},   // Dirección
        {wch: 15},   // Estado Nacimiento
        {wch: 18},   // Municipio Nacimiento
        {wch: 15},   // Estado Actual
        {wch: 18}    // Municipio Actual
    ];
    
    ws['!cols'] = colWidths;
    
    // Estilo para encabezados
    const range = XLSX.utils.decode_range(ws['!ref']);
    for (let C = range.s.c; C <= range.e.c; ++C) {
        const cellAddress = XLSX.utils.encode_cell({r: 0, c: C});
        if (!ws[cellAddress]) continue;
        ws[cellAddress].s = {
            fill: {fgColor: {rgb: "DC3545"}},
            font: {color: {rgb: "FFFFFF"}, bold: true},
            alignment: {horizontal: "center", vertical: "center"}
        };
    }
    
    // Estilo para alinear al centro todas las celdas de datos
    for (let R = 1; R <= range.e.r; ++R) {
        for (let C = range.s.c; C <= range.e.c; ++C) {
            const cellAddress = XLSX.utils.encode_cell({r: R, c: C});
            if (!ws[cellAddress]) continue;
            if (!ws[cellAddress].s) ws[cellAddress].s = {};
            ws[cellAddress].s.alignment = { 
                horizontal: "center", 
                vertical: "center",
                wrapText: true
            };
        }
    }
    
    XLSX.utils.book_append_sheet(wb, ws, "Alumnos");
    
    // Agregar hoja de resumen actualizada
    const resumen = [
        ["REPORTE DE ALUMNOS"],
        ["Fecha de generación:", new Date().toLocaleDateString('es-ES')],
        ["Hora de generación:", new Date().toLocaleTimeString('es-ES')],
        ["Total de alumnos:", filas.length],
        ["Institución:", "E.T. Fe y Alegría Lcdo. 'César David Rincón'"],
        ["Año escolar:", "2025-2026"],
        ["", ""],
        ["CAMPOS INCLUIDOS EN EL REPORTE:"],
        ["1. Información personal del alumno (15 campos)"],
        ["2. Información académica (2 campos)"],
        ["3. Información de contacto (3 campos)"],
        ["4. Información de ubicación (4 campos)"],
        ["", ""],
        ["NOTA: Este reporte NO incluye información de representantes"],
        ["Para información de representantes, use el reporte específico"]
    ];
    
    const wsResumen = XLSX.utils.aoa_to_sheet(resumen);
    wsResumen['!cols'] = [{wch: 30}, {wch: 40}];
    XLSX.utils.book_append_sheet(wb, wsResumen, "Resumen");
    
    XLSX.writeFile(wb, "Reporte_Alumnos.xlsx");
    registrarAuditoriaReporte('Excel', 'Alumnos');
});

document.getElementById('btnExportarPDF')?.addEventListener('click', async function(e) {
    e.preventDefault();
    $dropdownExport.style.display = 'none';
    
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF('landscape');
    
    await agregarEncabezado(doc);
    
    const tablaDatos = document.getElementById('tablaDatos');
    const filas = tablaDatos.querySelectorAll("tr[data-id]");
    const data = [];

    // Recorrer cada fila de alumnos - SIN DATOS DEL REPRESENTANTE
    filas.forEach((row, index) => {
        // Extraer datos del alumno SIN información del representante
        const datos = extraerDatosAlumnoParaPDF(row);
        
        // Agregar datos a la tabla - SIN DATOS DEL REPRESENTANTE
        // 10 campos en lugar de 14 (eliminamos: Representante, C.I. Rep., Parentesco)
        data.push([
            (index + 1).toString(),
            datos.nombres,
            datos.apellidos,
            datos.cedula,
            datos.genero,
            datos.fechaNacimiento,
            datos.nacionalidad,
            datos.grado,
            datos.promedio,
            datos.telefono,
            datos.direccion
        ]);
    });

    // Configurar tabla SIN columnas del representante (11 columnas en lugar de 14)
    const tableConfig = {
        head: [[
            '#', 'Nombres', 'Apellidos', 'Cédula', 'Género', 'Fecha Nac.',
            'Nacionalidad', 'Grado', 'Promedio', 'Teléfono', 'Dirección'
        ]],
        body: data,
        startY: 40,
        headStyles: { 
            fillColor: [220, 53, 69], 
            textColor: 255, 
            fontSize: 8,
            fontStyle: 'bold',
            halign: 'center',
            valign: 'middle'
        },
        bodyStyles: { 
            fontSize: 8,
            cellPadding: 3,
            halign: 'center',
            valign: 'middle'
        },
        styles: { 
            overflow: 'linebreak',
            halign: 'center',
            valign: 'middle',
            cellPadding: 3,
            lineColor: [220, 220, 220],
            lineWidth: 0.1
        },
        theme: 'grid',
        margin: { left: 10, right: 10 },
        tableWidth: 'auto',
        columnStyles: {
            0: { cellWidth: 10, halign: 'center' },   // #
            1: { cellWidth: 22, halign: 'center' },   // Nombres
            2: { cellWidth: 24, halign: 'center' },   // Apellidos
            3: { cellWidth: 20, halign: 'center' },   // Cédula
            4: { cellWidth: 20, halign: 'center' },   // Género
            5: { cellWidth: 22, halign: 'center' },   // Fecha Nac.
            6: { cellWidth: 25, halign: 'center' },   // Nacionalidad
            7: { cellWidth: 18, halign: 'center' },   // Grado
            8: { cellWidth: 20, halign: 'center' },   // Promedio
            9: { cellWidth: 25, halign: 'center' },   // Teléfono
            10: { cellWidth: 35, halign: 'center' }   // Dirección
        },
        didDrawPage: function(data) {
            // Pie de página centrado
            doc.setFontSize(8);
            doc.setTextColor(100);
            const pageWidth = doc.internal.pageSize.width;
            const text = `Fecha: ${new Date().toLocaleDateString('es-ES')} | Total alumnos: ${filas.length}`;
            const textWidth = doc.getTextWidth(text);
            doc.text(text, (pageWidth - textWidth) / 2, doc.internal.pageSize.height - 10);
            
            // Nota sobre campos omitidos
            doc.setFontSize(7);
            doc.setTextColor(150);
            const nota = "Nota: Este reporte NO incluye información de representantes. Para información de representantes, use el reporte específico.";
            const notaWidth = doc.getTextWidth(nota);
            doc.text(nota, (pageWidth - notaWidth) / 2, doc.internal.pageSize.height - 5);
        }
    };
    
    doc.autoTable(tableConfig);
    doc.save("Reporte_Alumnos.pdf");
    registrarAuditoriaReporte('PDF', 'Alumnos');
});

// Función para agregar encabezado al PDF (igual que en app.js)
async function agregarEncabezado(doc) {
    try {
        const logoPath = 'css/feyalegria.png';
        const logoData = await getBase64ImageFromURL(logoPath);
        doc.addImage(logoData, 'PNG', 10, 5, 20, 20);
        doc.setFontSize(14);
        doc.setTextColor(40);
        doc.setFont('helvetica', 'bold');
        doc.text('E.T. FE Y ALEGRÍA LCDO."CÉSAR DAVID RINCÓN"', 35, 15);
        doc.setFontSize(12);
        doc.setFont('helvetica', 'normal');
        doc.text('AÑO ESCOLAR 2025-2026', 35, 22);
        doc.setFontSize(10);
        doc.text('Fecha: ' + new Date().toLocaleDateString(), 180, 12);
    } catch (error) {
        doc.setFontSize(14);
        doc.text('E.T. FE Y ALEGRÍA LCDO. "CÉSAR DAVID RINCÓN"', 10, 15);
        doc.setFontSize(12);
        doc.text('AÑO ESCOLAR 2025-2026', 10, 22);
    }
}
// Función para extraer datos del alumno SIN información del representante (para Excel)
function extraerDatosAlumnoSinRepresentante(filaAlumno) {
    const datos = {
        // Datos básicos de la tabla principal
        nombres: '',
        apellidos: '',
        cedulaAlumno: '',
        promedio: '',
        grado: '',
        
        // Datos del detalle - Información Personal
        genero: 'No disponible',
        fechaNacimiento: 'No disponible',
        peso: 'No disponible',
        altura: 'No disponible',
        talla: 'No disponible',
        etnia: 'No disponible',
        discapacidad: 'No disponible',
        fechaIngreso: 'No disponible',
        nacionalidad: 'No disponible',
        
        // Contacto
        email: 'No disponible',
        telefono: 'No disponible',
        direccion: 'No disponible',
        
        // Ubicación
        estadoNacimiento: 'No disponible',
        municipioNacimiento: 'No disponible',
        estadoActual: 'No disponible',
        municipioActual: 'No disponible'
        
        // SE ELIMINAN: Datos del representante
    };
    
    // 1. Obtener datos básicos de la fila principal
    const celdas = filaAlumno.querySelectorAll("td");
    datos.nombres = celdas[1]?.textContent.trim() || '';
    datos.apellidos = celdas[2]?.textContent.trim() || '';
    datos.cedulaAlumno = celdas[3]?.textContent.trim() || '';
    datos.promedio = celdas[4]?.textContent.trim() || '';
    datos.grado = celdas[5]?.textContent.trim() || '';
    
    // 2. Obtener datos del detalle
    const detalleRow = filaAlumno.nextElementSibling;
    if (!detalleRow || !detalleRow.classList.contains('detalle')) {
        return datos;
    }
    
    const textoCompleto = detalleRow.textContent;
    
    // Función auxiliar para extraer campos
    const extraerCampo = (campo, patrones) => {
        for (const patron of patrones) {
            const regex = new RegExp(patron, 'i');
            const match = textoCompleto.match(regex);
            if (match && match[1]) {
                const valor = match[1].trim();
                return valor !== '' ? valor : 'No disponible';
            }
        }
        return 'No disponible';
    };
    
    // Extraer todos los campos del detalle (SIN datos del representante)
    datos.genero = extraerCampo('Género', ['Género:\\s*([^\\n]+)']);
    datos.fechaNacimiento = extraerCampo('Fecha Nacimiento', ['Fecha Nacimiento:\\s*([^\\n]+)']);
    datos.peso = extraerCampo('Peso', ['Peso:\\s*([^\\n]+)']);
    datos.altura = extraerCampo('Altura', ['Altura:\\s*([^\\n]+)']);
    datos.talla = extraerCampo('Talla', ['Talla:\\s*([^\\n]+)']);
    datos.etnia = extraerCampo('Etnia', ['Etnia:\\s*([^\\n]+)']);
    datos.discapacidad = extraerCampo('Discapacidad/Enfermedad', ['Discapacidad/Enfermedad:\\s*([^\\n]+)']);
    datos.fechaIngreso = extraerCampo('Fecha Ingreso', ['Fecha Ingreso:\\s*([^\\n]+)']);
    datos.nacionalidad = extraerCampo('Nacionalidad', ['Nacionalidad:\\s*([^\\n]+)']);
    datos.email = extraerCampo('Email/Red Social', ['Email/Red Social:\\s*([^\\n]+)']);
    datos.telefono = extraerCampo('Teléfono', ['Teléfono:\\s*([^\\n]+)']);
    datos.direccion = extraerCampo('Dirección', ['Dirección:\\s*([^\\n]+)']);
    datos.estadoNacimiento = extraerCampo('Estado Nacimiento', ['Estado Nacimiento:\\s*([^\\n]+)']);
    datos.municipioNacimiento = extraerCampo('Municipio Nacimiento', ['Municipio Nacimiento:\\s*([^\\n]+)']);
    datos.estadoActual = extraerCampo('Estado Actual', ['Estado Actual:\\s*([^\\n]+)']);
    datos.municipioActual = extraerCampo('Municipio Actual', ['Municipio Actual:\\s*([^\\n]+)']);
    
    return datos;
}

// Función para extraer datos del alumno para PDF (SIN representante)
function extraerDatosAlumnoParaPDF(filaAlumno) {
    const datos = {
        nombres: '',
        apellidos: '',
        cedula: '',
        genero: 'No disponible',
        fechaNacimiento: 'No disponible',
        nacionalidad: 'No disponible',
        grado: '',
        promedio: '',
        telefono: 'No disponible',
        direccion: 'No disponible'
        // SE ELIMINAN: representante, cedulaRepresentante, parentesco
    };
    
    // 1. Obtener datos básicos de la fila principal
    const celdas = filaAlumno.querySelectorAll("td");
    datos.nombres = celdas[1]?.textContent.trim() || '';
    datos.apellidos = celdas[2]?.textContent.trim() || '';
    datos.cedula = celdas[3]?.textContent.trim() || '';
    datos.promedio = celdas[4]?.textContent.trim() || '';
    datos.grado = celdas[5]?.textContent.trim() || '';
    
    // 2. Obtener datos del detalle
    const detalleRow = filaAlumno.nextElementSibling;
    if (detalleRow && detalleRow.classList.contains('detalle')) {
        const textoCompleto = detalleRow.textContent;
        
        const extraerCampo = (campo, patrones) => {
            for (const patron of patrones) {
                const regex = new RegExp(patron, 'i');
                const match = textoCompleto.match(regex);
                if (match && match[1]) {
                    const valor = match[1].trim();
                    return valor !== '' ? valor : 'No disponible';
                }
            }
            return 'No disponible';
        };
        
        datos.genero = extraerCampo('Género', ['Género:\\s*([^\\n]+)']);
        datos.fechaNacimiento = extraerCampo('Fecha Nacimiento', ['Fecha Nacimiento:\\s*([^\\n]+)']);
        datos.nacionalidad = extraerCampo('Nacionalidad', ['Nacionalidad:\\s*([^\\n]+)']);
        datos.telefono = extraerCampo('Teléfono', ['Teléfono:\\s*([^\\n]+)']);
        datos.direccion = extraerCampo('Dirección', ['Dirección:\\s*([^\\n]+)']);
    }
    
    return datos;
}

// ==========================================
// CONTROL DE MENÚ DESPLEGABLE Y BÚSQUEDAS DINÁMICAS
// ==========================================

// Control del menú lateral y submenús de búsqueda
document.addEventListener('DOMContentLoaded', function() {
    const btnMenu = document.getElementById('btn-menu');
    const menuLateral = document.getElementById('menu-lateral');
    const contenidoPrincipal = document.getElementById('contenido-principal');
    const menuBusqueda = document.querySelector('.menu-desplegable');
    const tituloBusqueda = document.querySelector('.menu-titulo');
    
    // Inicializar con menú cerrado
    if (menuLateral && contenidoPrincipal) {
        menuLateral.classList.add('cerrado');
        contenidoPrincipal.classList.add('menu-cerrado');
    }
    
    // Botón para abrir/cerrar menú lateral
    if (btnMenu && menuLateral) {
        btnMenu.addEventListener('click', function() {
            menuLateral.classList.toggle('cerrado');
            contenidoPrincipal.classList.toggle('menu-cerrado');
            
            // Cambiar ícono
            const icono = btnMenu.querySelector('i');
            if (menuLateral.classList.contains('cerrado')) {
                icono.className = 'fas fa-bars';
                // Cerrar también el menú de búsqueda cuando se cierra el menú lateral
                cerrarMenuBusqueda();
            } else {
                icono.className = 'fas fa-times';
            }
        });
    }
    
    // Control del menú desplegable de búsqueda
    if (menuBusqueda && tituloBusqueda) {
        tituloBusqueda.addEventListener('click', function(e) {
            e.preventDefault();
            menuBusqueda.classList.toggle('abierto');
        });
        
        // Configurar búsquedas dinámicas
        configurarBusquedasDinamicas();
    }
    
    // Cerrar menú al hacer clic en un enlace (en móviles)
    if (window.innerWidth <= 768) {
        const enlacesMenu = document.querySelectorAll('#menu-lateral a:not(.menu-titulo):not(.opcion-busqueda)');
        enlacesMenu.forEach(enlace => {
            enlace.addEventListener('click', function() {
                menuLateral.classList.add('cerrado');
                contenidoPrincipal.classList.add('menu-cerrado');
                cerrarMenuBusqueda();
                const icono = btnMenu.querySelector('i');
                if (icono) {
                    icono.className = 'fas fa-bars';
                }
            });
        });
    }
    
    // Actualizar contador de alumnos
    function actualizarContadorAlumnos() {
    const filas = document.querySelectorAll('#tablaDatos tr[data-id]');
    const contador = document.getElementById('contador-alumnos');
    if (contador) {
        const cantidad = filas.length;
        if (cantidad === 1) {
            contador.textContent = '1 Estudiante';
        } else {
            contador.textContent = `${cantidad} Estudiantes`;
        }
    }
}

    
    // Observar cambios en la tabla para actualizar contador
    const observer = new MutationObserver(function(mutations) {
        mutations.forEach(function(mutation) {
            if (mutation.type === 'childList') {
                actualizarContadorAlumnos();
            }
        });
    });
    
    const tablaDatos = document.getElementById('tablaDatos');
    if (tablaDatos) {
        observer.observe(tablaDatos, { childList: true });
        actualizarContadorAlumnos();
    }
});

// Función para cerrar el menú de búsqueda
function cerrarMenuBusqueda() {
    const menuBusqueda = document.querySelector('.menu-desplegable');
    if (menuBusqueda) {
        menuBusqueda.classList.remove('abierto');
    }
}

// Control de búsquedas dinámicas
function configurarBusquedasDinamicas() {
    const opcionesBusqueda = document.querySelectorAll('.opcion-busqueda');
    const busquedaActiva = document.getElementById('busqueda-activa');
    
    // Templates más compactos para cada tipo de búsqueda
    const templates = {
        general: `
            <div class="busqueda activa" data-tipo="general">
                <input type="text" name="busca" id="busca" placeholder="Buscar por cédula, nombre o apellido...">
                <button id="btnBusca" class="boton"><i class="fas fa-search"></i> Buscar</button>
                <button class="boton btn-cerrar-busqueda" title="Cerrar búsqueda">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `,
        etnia: `
            <div class="busqueda activa" data-tipo="etnia">
                <select name="busca_etnia" id="busca_etnia" class="select--etnia">
                    <option value="Todos">Todas las etnias</option>
                    <option value="Ninguna">Ninguna</option>
                    <option value="Wayuu">Wayuu</option>
                    <option value="Bari">Bari</option>
                    <option value="Yukpa">Yukpa</option>
                    <option value="Japreria">Japreria</option>
                    <option value="Anu">Añu</option>
                    <option value="Paraujanos">Paraujanos</option>
                </select>
                <button id="btnBuscaEtnia" class="boton"><i class="fas fa-search"></i> Buscar</button>
                <button class="boton btn-cerrar-busqueda" title="Cerrar búsqueda">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `,
        grado: `
            <div class="busqueda activa" data-tipo="grado">
                <select name="busca_grado_seccion" id="busca_grado_seccion">
                    <option value="Todos">Todos los alumnos</option>
                    <optgroup label="Por año">
                        <option value="1ro">1er año (todas secciones)</option>
                        <option value="2do">2do año (todas secciones)</option>
                        <option value="3ro">3er año (todas secciones)</option>
                        <option value="4to">4to año (todas secciones)</option>
                        <option value="5to">5to año (todas secciones)</option>
                        <option value="6to">6to año (todas secciones)</option>
                    </optgroup>
                    <optgroup label="Por año y sección">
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
                    </optgroup>
                </select>
                <button id="btnBuscaGrado" class="boton"><i class="fas fa-search"></i> Buscar</button>
                <button class="boton btn-cerrar-busqueda" title="Cerrar búsqueda">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `,
        representante: `
            <div class="busqueda activa" data-tipo="representante">
                <input type="text" name="busca_representante" id="busca_representante" placeholder="Buscar por nombre, apellido o cédula del representante...">
                <button id="btnBuscaRepresentante" class="boton"><i class="fas fa-search"></i> Buscar</button>
                <button class="boton btn-cerrar-busqueda" title="Cerrar búsqueda">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `
    };

    // Eventos para las opciones del menú
    opcionesBusqueda.forEach(opcion => {
        opcion.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            
            // Si es un enlace directo (como promedios.php), no hacer nada especial
            if (href && href !== '#') {
                // Permitir que el enlace funcione normalmente
                return;
            }
            
            e.preventDefault();
            const tipo = this.getAttribute('data-tipo');
            
            // Cerrar menú desplegable
            cerrarMenuBusqueda();
            
            // En móviles, cerrar el menú lateral después de seleccionar
            if (window.innerWidth <= 768) {
                const menuLateral = document.getElementById('menu-lateral');
                const contenidoPrincipal = document.getElementById('contenido-principal');
                const btnMenu = document.getElementById('btn-menu');
                
                if (menuLateral && contenidoPrincipal && btnMenu) {
                    menuLateral.classList.add('cerrado');
                    contenidoPrincipal.classList.add('menu-cerrado');
                    const icono = btnMenu.querySelector('i');
                    if (icono) {
                        icono.className = 'fas fa-bars';
                    }
                }
            }
            
            // Mostrar la búsqueda seleccionada
            mostrarBusqueda(tipo);
        });
    });

    function mostrarBusqueda(tipo) {
        if (templates[tipo]) {
            busquedaActiva.innerHTML = templates[tipo];
            
            // Re-asignar eventos después de insertar el HTML
            setTimeout(() => {
                asignarEventosBusqueda(tipo);
            }, 100);
            
            // Scroll suave al área de búsqueda
            busquedaActiva.scrollIntoView({ 
                behavior: 'smooth', 
                block: 'start' 
            });
        }
    }

    function asignarEventosBusqueda(tipo) {
        // Evento para cerrar búsqueda
        const btnCerrar = document.querySelector('.btn-cerrar-busqueda');
        if (btnCerrar) {
            btnCerrar.addEventListener('click', function() {
                busquedaActiva.innerHTML = '';
            });
        }

        // Re-asignar eventos específicos de cada búsqueda
        switch(tipo) {
            case 'general':
                // Este sí funcionaba porque "ejecutarBusquedaGeneral" existe y lee el input internamente
                document.getElementById('btnBusca')?.addEventListener('click', ejecutarBusquedaGeneral);
                document.getElementById('busca')?.addEventListener('keypress', function(e) {
                    if (e.key === 'Enter') ejecutarBusquedaGeneral();
                });
                break;
                
            case 'etnia':
                // CORRECCIÓN: Leemos el valor y llamamos a la función correcta 'buscarPorEtnia'
                document.getElementById('btnBuscaEtnia')?.addEventListener('click', function() {
                    const valor = document.getElementById('busca_etnia').value;
                    buscarPorEtnia(valor);
                });
                break;
                
            case 'grado':
                // CORRECCIÓN: Leemos el valor y llamamos a 'buscarPorGradoSeccion'
                document.getElementById('btnBuscaGrado')?.addEventListener('click', function() {
                    const valor = document.getElementById('busca_grado_seccion').value;
                    buscarPorGradoSeccion(valor);
                });
                break;
                
            case 'representante':
                // CORRECCIÓN: Leemos el valor y llamamos a 'buscarPorRepresentante'
                const accionBuscarRep = function() {
                    const valor = document.getElementById('busca_representante').value;
                    buscarPorRepresentante(valor);
                };
                
                document.getElementById('btnBuscaRepresentante')?.addEventListener('click', accionBuscarRep);
                document.getElementById('busca_representante')?.addEventListener('keypress', function(e) {
                    if (e.key === 'Enter') accionBuscarRep();
                });
                break;
        }
        
        // Focus en el campo correspondiente para escribir rápido
        const campo = busquedaActiva.querySelector('input, select');
        if (campo) campo.focus();
    }
}

    // Funciones ejecutoras (Wrappers que llaman a la función principal)
    function ejecutarBusquedaGeneral() {
    const terminoInput = document.getElementById('busca')?.value.trim().toLowerCase();
    if (!terminoInput) { alert('Ingrese un término'); return; }

    // 1. Dividimos lo que escribe el usuario (Ej: "Juan 1234")
    const palabrasBusqueda = terminoInput.split(/\s+/);

    const resultados = datosAlumnosLocal.filter(a => {
        // 2. Creamos una cadena con TODOS los datos del alumno
        const datosCompletos = `${a.nombres} ${a.apellidos} ${a.cedula_alumno || ''}`.toLowerCase();
        
        // 3. Verificamos que TODAS las palabras escritas aparezcan en los datos
        // Esto permite encontrar "Juan 123" aunque estén en campos separados
        return palabrasBusqueda.every(palabra => datosCompletos.includes(palabra));
    });

    actualizarAmbasTablas(resultados, `No se encontraron resultados para "${terminoInput}"`);
}

function buscarPorRepresentante(termino) {
    // Si el término viene vacío, no hacemos nada
    if (!termino) return;
    
    const term = termino.toLowerCase().trim();
    const palabrasBusqueda = term.split(/\s+/);
    
    const resultados = datosAlumnosLocal.filter(a => {
        if (!a.representante) return false;
        
        const rep = a.representante;
        // Creamos la cadena de datos del representante
        const datosRep = `${rep.nombre} ${rep.apellido} ${rep.cedula_representante || ''}`.toLowerCase();
        
        // Verificamos combinaciones (Ej: Nombre del rep + Cédula del rep)
        return palabrasBusqueda.every(palabra => datosRep.includes(palabra));
    });
    
    actualizarAmbasTablas(resultados, `No se encontraron alumnos asociados al representante "${termino}"`);
}

function buscarPorEtnia(etnia) {
    if (etnia === 'Todos') { 
        actualizarAmbasTablas(datosAlumnosLocal);
        return; 
    }
    
    const resultados = datosAlumnosLocal.filter(a => {
        const e = (a.etnia || 'Ninguna').toLowerCase();
        return etnia === 'Ninguna' ? (!a.etnia || a.etnia === 'Ninguna') : e.includes(etnia.toLowerCase());
    });
    
    actualizarAmbasTablas(resultados, `No hay alumnos de etnia ${etnia}`);
}

function buscarPorGradoSeccion(grado) {
    if (grado === 'Todos') { 
        actualizarAmbasTablas(datosAlumnosLocal);
        return; 
    }
    
    const resultados = datosAlumnosLocal.filter(a => a.grado && a.grado.toLowerCase().startsWith(grado.toLowerCase()));
    
    actualizarAmbasTablas(resultados, `No hay alumnos en ${grado}`);
}

// --- FUNCIÓN AUXILIAR PARA ACTUALIZAR TABLAS ---
function actualizarAmbasTablas(datos, mensajeError = "No se encontraron registros") {
    if (datos.length === 0) {
        $tablaDatos.innerHTML = `<tr><td colspan="7" style="text-align:center; padding: 20px;">${mensajeError}</td></tr>`;
        if($invisible_table) $invisible_table.innerHTML = ""; 
    } else {
        llenarTablaConAnimacion(datos);
        llenarTablaInvisible(datos); 
    }
}

function getBase64ImageFromURL(url) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'Anonymous';
        img.onload = () => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            canvas.width = img.width;
            canvas.height = img.height;
            ctx.drawImage(img, 0, 0);
            const dataURL = canvas.toDataURL('image/png');
            resolve(dataURL);
        };
        img.onerror = reject;
        img.src = url;
    });
} 

// Función para mostrar notificación de éxito
function mostrarNotificacionExito(esEdicion = false) {
    const notificacion = document.getElementById('notificacion-exito');
    const overlay = document.getElementById('overlay-notificacion');
    const mensaje = document.querySelector('.mensaje-exito');
    
    if (notificacion && overlay && mensaje) {
        // Cambiar el mensaje y clase según si es edición o creación
        if (esEdicion) {
            mensaje.textContent = 'Datos del alumno actualizados con éxito';
            mensaje.classList.remove('creacion');
            mensaje.classList.add('edicion');
        } else {
            mensaje.textContent = 'Alumno agregado con éxito';
            mensaje.classList.remove('edicion');
            mensaje.classList.add('creacion');
        }
        
        // Mostrar notificación y overlay
        notificacion.style.display = 'block';
        overlay.style.display = 'block';
        
        // Ocultar automáticamente después de 3 segundos
        setTimeout(() => {
            notificacion.style.display = 'none';
            overlay.style.display = 'none';
        }, 3000);
    }
}

window.addEventListener('pagehide', function() {
    if (window.temporizadorSesion) {
        window.temporizadorSesion.destruir();
    }
});

// Respaldo para navegadores móviles
document.addEventListener('visibilitychange', function() {
    if (document.visibilityState === 'hidden') {
        // Guardar estado si es necesario, pero no destruir
        if (document.body.classList.contains('loggedin')) {
            localStorage.setItem('ultimaActividad', Date.now().toString());
        }
    }
});

// Función para avisar al servidor que se hizo un reporte
function registrarAuditoriaReporte(tipo, modulo) {
    fetch('/api/auditoria/reporte', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
            // No hace falta CSRF token porque usamos la excepción api/*
        },
        body: JSON.stringify({ tipo: tipo, modulo: modulo })
    }).catch(err => console.error("No se pudo registrar auditoría:", err));
}

// FORZAR LA ELIMINACIÓN DE CUALQUIER LISTENER 'UNLOAD' ANTIGUO
// (Esto previene que librerías de terceros o caché disparen el error)
window.removeEventListener('unload', function(){});
 
// ==========================================
// INICIALIZACIÓN FINAL
// ==========================================

cargarAlumnos() // inicia por aqui
cargarAlumnosTablaInvisible()
cargarRepresentantes()
limpiarFormulario()