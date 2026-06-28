class TemporizadorSesion {
    constructor() {
        this.tiempoInactivo = 0;
        this.tiempoMaximoInactivo = 5 * 60 * 1000; // 5 minutos
        this.tiempoAlerta = 4 * 60 * 1000;         // 4 minutos
        this.alertaMostrada = false;
        this.tiempoRestante = 1 * 60; 
        this.ultimoPing = Date.now();
        this.intervaloPing = 25 * 1000;
        this.verificacionServidor = 30 * 1000;
        
        if (window.temporizadorSesion) {
            return window.temporizadorSesion;
        }
        window.temporizadorSesion = this;
        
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
    
    configurarVisibilityChange() {
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) {
                this.verificarSesionServidor(true);
            }
        });
    }
    
    configurarStorageSync() {
        window.addEventListener('storage', (e) => {
            if (e.key === 'ultimaActividad' && e.newValue) {
                this.reiniciarTemporizador();
            }
        });
    }
    
    iniciarTemporizador() {
        this.limpiarEventListeners();
        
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
        
        this.intervalId = setInterval(() => {
            this.verificarSesion();
        }, 1000);
        
        this.servidorIntervalId = setInterval(() => {
            this.verificarSesionServidor(false);
        }, this.verificacionServidor);
    }
    
    iniciarPingServidor() {
        this.pingIntervalId = setInterval(() => {
            if (this.usuarioEstaAutenticado()) {
                this.actualizarActividadServidor();
            }
        }, this.intervaloPing);
    }
    
    // CORREGIDO: Conexión a Laravel
    async actualizarActividadServidor() {
        try {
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
    
    // CORREGIDO: Verificación con Laravel
    async verificarSesionServidor(forzar = false) {
        const tiempoDesdeUltimaVerificacion = Date.now() - this.ultimoPing;
        if (!forzar && tiempoDesdeUltimaVerificacion < 20000) {
            return;
        }
        
        try {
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
        
        if (this.usuarioEstaAutenticado()) {
            const ahora = Date.now();
            localStorage.setItem('ultimaActividad', ahora.toString());
            this.actualizarActividadServidor();
        }
    }
    
    usuarioEstaAutenticado() {
        const tieneClaseLoggedIn = document.body.classList.contains('loggedin');
        const variablePHPLoggedIn = typeof phpLoggedIn !== 'undefined' && phpLoggedIn === true;
        const enPaginaLogin = window.location.pathname.includes('login.php') || 
                             window.location.pathname.includes('sesion_expirada.php');
        
        return tieneClaseLoggedIn && variablePHPLoggedIn && !enPaginaLogin;
    }
    
    verificarSesion() {
        if (!this.usuarioEstaAutenticado()) return;
        
        this.tiempoInactivo += 1000;
        
        if (this.tiempoInactivo >= this.tiempoMaximoInactivo) {
            this.cerrarSesion();
            return;
        }
        
        if (this.alertaMostrada) {
            this.tiempoRestante = Math.max(0, this.tiempoRestante - 1);
            this.actualizarTiempoRestante();
            
            if (this.tiempoRestante === 0) {
                this.cerrarSesion();
                return;
            }
        }
        
        if (this.tiempoInactivo >= this.tiempoAlerta && !this.alertaMostrada) {
            this.mostrarAlerta();
            this.alertaMostrada = true;
            this.tiempoRestante = 60; 
        }
        
        this.verificarInactividadEntrePestanas();
    }
    
    verificarInactividadEntrePestanas() {
        const ultimaActividad = localStorage.getItem('ultimaActividad');
        if (ultimaActividad) {
            const tiempoTranscurridoGlobal = Date.now() - parseInt(ultimaActividad);
            if (tiempoTranscurridoGlobal > this.tiempoMaximoInactivo) {
                this.cerrarSesion();
                return;
            }
            if (tiempoTranscurridoGlobal > this.tiempoInactivo) {
                this.tiempoInactivo = tiempoTranscurridoGlobal;
            }
        }
    }
    
    verificarSesionAlCargar() {
        if (!this.usuarioEstaAutenticado()) return;
        
        const ultimaActividad = localStorage.getItem('ultimaActividad');
        if (ultimaActividad) {
            const tiempoTranscurrido = Date.now() - parseInt(ultimaActividad);
            const tiempoMaximo = 5 * 60 * 1000; 
            
            if (tiempoTranscurrido > tiempoMaximo) {
                localStorage.removeItem('ultimaActividad');
                sessionStorage.removeItem('formularioTemporalAlumnos');
                return; 
            }
            this.reiniciarTemporizador();
        } else {
            this.reiniciarTemporizador();
        }
        setTimeout(() => { this.verificarSesionServidor(true); }, 2000);
    }
    
    mostrarAlerta() {
        if (document.getElementById('alerta-inactividad')) return;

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
        
        const btnContinuar = document.getElementById('btn-continuar-sesion');
        btnContinuar.addEventListener('click', () => { this.reiniciarTemporizador(); });
        
        // (Estilos de hover omitidos para brevedad, pero funcionan igual)
    }
    
    actualizarTiempoRestante() {
        const tiempoElement = document.getElementById('tiempo-restante');
        if (tiempoElement) {
            const minutos = Math.floor(this.tiempoRestante / 60);
            const segundos = this.tiempoRestante % 60;
            tiempoElement.textContent = minutos + ':' + segundos.toString().padStart(2, '0');
            
            if (this.tiempoRestante <= 60) { 
                tiempoElement.style.color = '#ff6b6b';
            } else {
                tiempoElement.style.color = ''; 
            }
        }
    }
    
    quitarAlerta() {
        const alerta = document.getElementById('alerta-inactividad');
        const overlay = document.getElementById('overlay-inactividad');
        if (alerta) alerta.remove();
        if (overlay) overlay.remove();
    }
    
    cerrarSesion() {
        console.log('Cerrando sesión por inactividad...');
        this.quitarAlerta();
        this.guardarDatosTemporales();
        this.redirigirALogin();
    }
    
    // CORREGIDO: Redirección a ruta Laravel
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

// Iniciar
document.addEventListener('DOMContentLoaded', function() {
    new TemporizadorSesion();
    // (Lógica de restauración de datos igual que antes)
});

window.addEventListener('beforeunload', function() {
    if (document.body.classList.contains('loggedin')) {
        localStorage.setItem('ultimaActividad', Date.now().toString());
    }
});

// CORREGIDO: Cambio de evento unload a pagehide
window.addEventListener('pagehide', function() {
    if (window.temporizadorSesion) {
        window.temporizadorSesion.destruir();
    }
});

// Iniciar el temporizador cuando la página cargue
document.addEventListener('DOMContentLoaded', function() {
    new TemporizadorSesion();
    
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

window.addEventListener('beforeunload', function() {
    if (document.body.classList.contains('loggedin')) {
        localStorage.setItem('ultimaActividad', Date.now().toString());
    }
});

window.addEventListener('pagehide', function() {
    if (window.temporizadorSesion) {
        window.temporizadorSesion.destruir();
    }
});

// ==============================================================
// MODIFICACIÓN 1: Rutas de la API apuntando a Laravel (Puerto 8000)
// ==============================================================
const URLbase = "/api/alumnos/"; 
const URLbase2 = "/api/representantes/"; 
const URLfotos = "/fotos/";

// --- AGREGAR ESTA LÍNEA ---
let datosAlumnosLocal = []; 
// --------------------------

const $tablaDatos = document.getElementById("tablaDatos");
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
const $id_alumno=document.getElementById("id_alumno") 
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
        datosAlumnosLocal = datos; // <--- GUARDAMOS EN MEMORIA
        llenarTablaConAnimacion(datos);
        llenarTablaInvisible(datos);
    })
    .catch(error => {
        console.error('Error al cargar alumnos:', error);
    });
}

const cargarAlumnosTablaInvisible = () => {
    fetch(URLbase)
    .then(resultado => { resultado.json()
    .then(datos => {
        llenarTablaInvisible(datos)
       })
    })
}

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
    // Verificar si existe el select antes de llenarlo (para evitar errores en páginas que no lo tienen)
    if (!$id_representante) return;

    let acum = '<option value="">Seleccione un representante...</option>';
    datos.forEach(d => {
        const nombreCompleto = `${d.apellido}, ${d.nombre}`;
        const cedulaFormateada = formatearCedula(d.cedula_representante);
        acum += `<option value="${d.id_representante}" title="${nombreCompleto} - C.I. ${cedulaFormateada}">
                   ${nombreCompleto} - C.I. ${cedulaFormateada}
                </option>`;
    })
    $id_representante.innerHTML = acum;
}

function formatearCedula(cedula) {
    if (!cedula) return '';
    return cedula.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

// ==============================================================
// MODIFICACIÓN 2: Funciones de Búsqueda conectadas a Laravel API
// ==============================================================

// Buscar por Representante
function buscarPorRepresentante(terminoCodificado) {
    console.log('🔍 Buscando alumnos por representante:', terminoCodificado);
    
    $tablaDatos.innerHTML = '<tr><td colspan="7" style="text-align:center;">Buscando alumnos...</td></tr>';
    
    const terminoMostrar = decodeURIComponent(terminoCodificado);
    
    // URL Corregida para Laravel API
    fetch(`${URLbase}representante/${terminoCodificado}`)
        .then(resultado => {
            if (!resultado.ok) {
                throw new Error(`Error HTTP ${resultado.status}`);
            }
            return resultado.json();
        })
        .then(datos => {
            if (!datos || datos.length === 0) {
                alert(`No se encontraron alumnos con representantes que coincidan con: ${terminoMostrar}`);
                cargarAlumnos();
            } else {
                console.log(`✅ Encontrados ${datos.length} alumnos`);
                llenarTablaConAnimacion(datos);
                llenarTablaInvisible(datos);
            }
        })
        .catch(error => {
            console.error('Error:', error);
            alert('Error al buscar: ' + error.message);
            cargarAlumnos();
        });
}

// Buscar por Grado
function buscarPorGradoSeccion(gradoSeccion) {
    let url;
    let textoBusqueda = gradoSeccion;
    
    if (gradoSeccion === 'Todos') {
        url = `${URLbase}`; // Trae todos si selecciona Todos
        textoBusqueda = 'todos los grados';
        cargarAlumnos(); // Usamos la función normal
        return;
    } else {
        // URL Corregida para Laravel API
        url = `${URLbase}grado/${encodeURIComponent(gradoSeccion)}`;
    }

    $tablaDatos.innerHTML = '<tr><td colspan="9" style="text-align:center;">Buscando alumnos de '+textoBusqueda+'...</td></tr>';
    
    fetch(url)
        .then(resultado => {
            if (!resultado.ok) throw new Error('Error en el servidor');
            return resultado.json();
        })
        .then(datos => {
            if (!datos || datos.length === 0) {
                $tablaDatos.innerHTML = '<tr><td colspan="9" style="text-align:center;">No se encontraron alumnos para '+textoBusqueda+'</td></tr>';
            } else {
                llenarTablaConAnimacion(datos);
                llenarTablaInvisible(datos);
            }
        })
        .catch(error => {
            console.error('Error:', error);
            $tablaDatos.innerHTML = '<tr><td colspan="9" style="text-align:center;color:red;">Error al cargar datos</td></tr>';
        });
}

// Buscar por Etnia
function buscarPorEtnia(etnia) {
    if (etnia === "Todos") {
        cargarAlumnos();
        return;
    }

    $tablaDatos.innerHTML = '<tr><td colspan="7" style="text-align:center;">Buscando alumnos de etnia '+etnia+'...</td></tr>';
    
    // URL Corregida para Laravel API
    fetch(`${URLbase}etnia/${encodeURIComponent(etnia)}`)
        .then(resultado => {
            if (!resultado.ok) throw new Error('Error en el servidor');
            return resultado.json();
        })
        .then(datos => {
            if (!datos || datos.length === 0) {
                $tablaDatos.innerHTML = '<tr><td colspan="7" style="text-align:center;">No se encontraron alumnos para la etnia: '+etnia+'</td></tr>';
            } else {
                llenarTablaConAnimacion(datos);
                llenarTablaInvisible(datos);
            }
        })
        .catch(error => {
            console.error('Error:', error);
            $tablaDatos.innerHTML = '<tr><td colspan="7" style="text-align:center;color:red;">Error al cargar datos</td></tr>';
            cargarAlumnos();
        });
}

function llenarTablaConAnimacion(datos) {
    let acum = "";
    
    // Mensaje si no hay datos
    if (!datos || datos.length === 0) {
        $tablaDatos.innerHTML = '<tr><td colspan="7" style="text-align:center;">No se encontraron registros</td></tr>';
        return;
    }

    datos.forEach(d => {
        const promedioNumero = parseFloat(d.promedio) || 0;
        const promedioFormateado = promedioNumero.toFixed(2);
        const clasePromedio = getClasePromedio(promedioNumero);
        
        // SOLO BOTÓN DE VER FICHA (Sin Editar/Borrar)
        const botonesAccion = `
            <button class="mostrar-detalle btnAccion" title="Ver ficha completa">
                <i class="fas fa-eye"></i> Detalles
            </button>
        `;

        acum += `<tr data-id=${d.id_alumno} class="fila-nueva"> 
            <td><img src="${URLfotos + d.foto}" class="fotico"></td>
            <td>${d.nombres}</td>
            <td>${d.apellidos}</td>
            <td>${d.cedula_alumno}</td>
            <td class="${clasePromedio}">${promedioFormateado}</td>
            <td>${d.grado}</td>
            <td>
                ${botonesAccion}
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
                    
                    ${d.representante ? `
                    <div class="detalle-familiar" style="margin-top:15px; border-top:1px solid #eee; padding-top:10px;">
                        <h3><i class="fas fa-user-friends"></i> Representante</h3>
                        <div class="detalle-grid">
                            <div class="detalle-item"><strong>Nombre:</strong> ${d.representante.nombre} ${d.representante.apellido}</div>
                            <div class="detalle-item"><strong>Cédula:</strong> ${d.representante.cedula_representante}</div>
                            <div class="detalle-item"><strong>Teléfono:</strong> ${d.representante.telefono_representante}</div>
                            <div class="detalle-item"><strong>Email:</strong> ${d.representante.email_representante || 'N/A'}</div>
                        </div>
                    </div>` : ''}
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
            
            document.querySelectorAll(".detalle").forEach(detalle => {
                detalle.style.display = "none";
            });
            
            if (!estabaAbierto) {
                filaDetalle.style.display = "table-row";
            }
        });
    });
};

const llenarTablaInvisible = (datos) => {
    let acum = "", fila = 1;
    
    if (!datos) return;

    datos.forEach(d => {
        // Preparar datos del representante (evita errores si es null)
        let repNombre = "N/A";
        let repCedula = "N/A";
        
        if (d.representante) {
            repNombre = `${d.representante.nombre || ''} ${d.representante.apellido || ''}`;
            repCedula = d.representante.cedula_representante || 'N/A';
        }

        // Construir fila con TODOS los campos
        acum += `<tr> 
            <td>${fila++}</td> 
            <td>${d.nombres || ''}</td>
            <td>${d.apellidos || ''}</td>
            <td>${d.cedula_alumno || ''}</td>
            <td>${d.email || ''}</td>
            <td>${d.telefono || ''}</td>
            <td>${d.genero || ''}</td>
            <td>${d.fecha_de_nacimiento || ''}</td>
            <td>${d.peso || ''}</td>
            <td>${d.altura || ''}</td>
            <td>${d.talla || ''}</td>
            <td>${d.direccion || ''}</td>
            <td>${d.grado || ''}</td>
            <td>${d.etnia || ''}</td>
            <td>${d.discapacidad || ''}</td>
            <td>${d.fecha_de_ingreso || ''}</td>
            <td>${d.nacionalidad || ''}</td>
            <td>${d.estado_donde_nacio || ''}</td>
            <td>${d.municipio_donde_nacio || ''}</td> 
            <td>${d.estado_donde_vive_actualmente || ''}</td>
            <td>${d.municipio_donde_vive_actualmente || ''}</td>
            <td>${d.promedio || 0.00}</td>
            <td>${repNombre}</td>
            <td>${repCedula}</td>
        </tr>`;
    });
    $invisible_table.innerHTML = acum;
}

// Variables globales para el modal, verificando su existencia
const modal = document.getElementById("formulario");
const btnAbrirFormulario = document.getElementById("btnAbrirFormulario");
const span = document.getElementsByClassName("close")[0];

if (btnAbrirFormulario) {
    btnAbrirFormulario.onclick = function() {
        if(modal) {
            modal.style.display = "block";
            limpiarFormulario();
        }
    }
}

if (span) {
    span.onclick = function() {
        if(modal) {
            modal.style.display = "none";
            limpiarFormulario();
        }
    }
}

window.onclick = function(event) {
    if (modal && event.target == modal) {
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
        // Cambiar URL a Laravel API
        fetch(URLbase+"id/"+id_alumno,{method:"GET"})
        .then(resultado => {
            return resultado.json();
        })
        .then(datos =>{
            mostrarDatosAlumnoEnFormulario(datos);
            if(modal) modal.style.display = "block";
        })
        .catch(error => {
            console.error('Error al cargar datos para editar:', error);
            alert('Error al cargar los datos del alumno');
        });
    }
    
    // Para BORRAR
    if(quiereBorrar && id_alumno){
        const nombre = fila.cells[1]?.textContent || '';
        eliminarAlumno(id_alumno, nombre); 
    }
});

function eliminarAlumno(id, nombre = '') {
    const confirmacion = confirm(`¿Estás seguro de que deseas eliminar ${nombre ? 'a ' + nombre : 'este alumno'}?`);
    
    if (!confirmacion) {
        return;
    }
    
    const fila = document.querySelector(`tr[data-id="${id}"]`);
    const filaDetalle = fila ? fila.nextElementSibling : null;
    
    if (fila) {
        fila.style.transition = 'all 0.5s ease';
        fila.style.opacity = '0';
        fila.style.transform = 'translateX(-100%)';
        
        if (filaDetalle && filaDetalle.classList.contains('detalle')) {
            filaDetalle.style.transition = 'all 0.5s ease';
            filaDetalle.style.opacity = '0';
            filaDetalle.style.transform = 'translateX(-100%)';
        }
    }
    
    // URL Corregida para Laravel API
    fetch(URLbase + id, { method: "DELETE" })
    .then(resultado => {
        if (!resultado.ok) {
            throw new Error('Error en la respuesta del servidor');
        }
        return resultado.json();
    })
    .then(datos => {
        setTimeout(() => {
            if (fila && fila.parentNode) {
                fila.parentNode.removeChild(fila);
            }
            if (filaDetalle && filaDetalle.parentNode) {
                filaDetalle.parentNode.removeChild(filaDetalle);
            }
            
            const filasActuales = document.querySelectorAll('#tablaDatos tr[data-id]');
            const contador = document.getElementById('contador-alumnos');
            if (contador) {
                contador.textContent = filasActuales.length === 1 ? '1 Estudiante' : `${filasActuales.length} Estudiantes`;
            }
            
            mostrarNotificacionEliminacion();
            cargarAlumnosTablaInvisible();
            
        }, 500);
    })
    .catch(error => {
        console.error('Error al eliminar:', error);
        alert('Error al eliminar el alumno: ' + error.message);
        if (fila) {
            fila.style.opacity = '1';
            fila.style.transform = 'translateX(0)';
        }
    });
}

function mostrarNotificacionEliminacion() {
    const notificacion = document.getElementById('notificacion-eliminacion');
    const overlay = document.getElementById('overlay-eliminacion');
    
    if (!notificacion || !overlay) {
        alert('Alumno eliminado con éxito');
        return;
    }
    
    notificacion.classList.add('mostrar');
    overlay.classList.add('mostrar');
    
    const circulo = notificacion.querySelector('.circulo-eliminacion');
    if (circulo) {
        circulo.style.animation = 'escalaCirculo 0.5s ease, pulseRojo 0.5s ease 0.5s';
    }
    
    setTimeout(() => {
        notificacion.classList.remove('mostrar');
        overlay.classList.remove('mostrar');
        if (circulo) {
            circulo.style.animation = '';
        }
    }, 3000);
}

function mostrarDatosAlumnoEnFormulario(m){
    // Nota: Dependiendo de si Laravel devuelve un array [0] o el objeto directo
    // Ajusta si es necesario. Generalmente Eloquent devuelve colección (array)
    const data = Array.isArray(m) ? m[0] : m;

    $nombres.value = data.nombres;
    $apellidos.value = data.apellidos;
    $cedula_alumno.value = data.cedula_alumno;
    $email.value = data.email;
    $telefono.value = data.telefono;
    $genero.value = data.genero;
    $fecha_de_nacimiento.value = data.fecha_de_nacimiento;
    $peso.value = data.peso;
    $altura.value = data.altura;
    $talla.value = data.talla;
    $direccion.value = data.direccion;
    $grado.value = data.grado;
    $etnia.value = data.etnia;
    $discapacidad.value = data.discapacidad;
    $fecha_de_ingreso.value = data.fecha_de_ingreso;
    $nacionalidad.value = data.nacionalidad;
    $estado_donde_nacio.value = data.estado_donde_nacio;
    $municipio_donde_nacio.value = data.municipio_donde_nacio;
    $estado_donde_vive_actualmente.value = data.estado_donde_vive_actualmente;
    $municipio_donde_vive_actualmente.value = data.municipio_donde_vive_actualmente;
    $id_alumno.value = data.id_alumno;
    
    $imgDefault.src = URLfotos + (data.foto || 'default.png');
    $promedio.value = data.promedio || 0.00;
    
    if ($id_representante) $id_representante.value = data.id_representante;
    if (document.getElementById('parentesco')) document.getElementById('parentesco').value = data.parentesco || 'Padre/Madre';
    
    $btnOk.value="Editar"
    $nombres.focus()

    actualizarTituloFormulario(true);
}

if($foto) {
    $foto.addEventListener("change",()=>{
        $imgDefault.src=URL.createObjectURL($foto.files[0])
    })
}

// GUARDAR DATOS (POST)
if ($btnOk) {
    $btnOk.addEventListener("click", (e) => {
        e.preventDefault();
        if (!$frmalumnos.reportValidity()) {
            return;
        }

        let datosEnviar = new FormData($frmalumnos);
        let id_alumno = $id_alumno.value;
        let peticion = URLbase;
        let esEdicion = false;
        
        if(id_alumno > -1){
            // Para Laravel: Si usamos POST para editar, a veces conviene _method=PUT o usar la ruta específica
            // Aquí usamos la ruta /alumnos/{id} definida en tu api.php para store
            peticion = peticion + id_alumno; 
            esEdicion = true;
        }

        limpiarErrores();
        
        $btnOk.value = "Guardando...";
        $btnOk.disabled = true;
        
        fetch(peticion, { 
            method: "POST", 
            body: datosEnviar 
        })
        .then(async resultado => {
            const responseText = await resultado.text();
            
            if (!resultado.ok) {
                let errorData;
                try {
                    errorData = JSON.parse(responseText);
                } catch {
                    errorData = { error: responseText || `Error ${resultado.status}` };
                }
                throw new Error(JSON.stringify({
                    status: resultado.status,
                    data: errorData
                }));
            }
            
            try { return JSON.parse(responseText); } catch { return { success: true }; }
        })
        .then(datos => {
            cargarAlumnos();
            limpiarFormulario();
            if(modal) modal.style.display = "none";
            mostrarNotificacionExito(esEdicion);
        })
        .catch(error => {
            console.error("Error completo:", error);
            try {
                const errorObj = JSON.parse(error.message);
                if (errorObj.status === 400) {
                    mostrarErrorCampo($cedula_alumno, "Cédula duplicada o datos inválidos");
                } else {
                    alert("Error del servidor: " + (errorObj.data?.error || "Desconocido"));
                }
            } catch (parseError) {
                alert("Error inesperado: " + error.message);
            }
        })
        .finally(() => {
            $btnOk.value = esEdicion ? "Editar" : "Agregar";
            $btnOk.disabled = false;
        });
    });
}

function mostrarErrorCampo(campo, mensaje) {
    if(!campo) return;
    campo.classList.add('input-error');
    campo.style.animation = 'shake 0.5s ease-in-out';
    setTimeout(() => {
        campo.style.animation = '';
    }, 500);
    
    let errorElement = campo.parentNode.querySelector('.error-message');
    if (!errorElement) {
        errorElement = document.createElement('div');
        errorElement.className = 'error-message';
        campo.parentNode.insertBefore(errorElement, campo.nextSibling);
    }
    
    errorElement.textContent = mensaje;
    errorElement.style.display = 'block';
    
    campo.addEventListener('input', function limpiarHandler() {
        campo.classList.remove('input-error');
        if (errorElement) {
            errorElement.style.display = 'none';
            errorElement.textContent = '';
        }
        campo.removeEventListener('input', limpiarHandler);
    });
}

function limpiarErrores() {
    document.querySelectorAll('.input-error').forEach(element => {
        element.classList.remove('input-error');
    });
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
    limpiarErrores();
    
    if($nombres) $nombres.value = "";
    if($apellidos) $apellidos.value = "";
    if($cedula_alumno) $cedula_alumno.value = "";
    if($email) $email.value = "";
    if($telefono) $telefono.value = "";
    if($genero) $genero.value = "";
    if($fecha_de_nacimiento) $fecha_de_nacimiento.value = "";
    if($peso) $peso.value = "";
    if($altura) $altura.value = "";
    if($talla) $talla.value = "";
    if($direccion) $direccion.value = "";
    if($grado) $grado.value = "";
    if($etnia) $etnia.value = "";
    if($discapacidad) $discapacidad.value = "";
    if($fecha_de_ingreso) $fecha_de_ingreso.value = "";
    if($nacionalidad) $nacionalidad.value = "";
    if($estado_donde_nacio) $estado_donde_nacio.value = "";
    if($municipio_donde_nacio) $municipio_donde_nacio.value = "";
    if($estado_donde_vive_actualmente) $estado_donde_vive_actualmente.value = "";
    if($municipio_donde_vive_actualmente) $municipio_donde_vive_actualmente.value = "";
    if($foto) $foto.value = "";
    if($promedio) $promedio.value = 0.00;
    
    if($imgDefault) $imgDefault.src = "css/default.png";
    
    if($id_alumno) $id_alumno.value = -1;
    if($btnOk) $btnOk.value = "Agregar";
    if($id_representante) $id_representante.selectedIndex = 0;
    if(document.getElementById('parentesco')) document.getElementById('parentesco').value = 'Padre/Madre';
    
    actualizarTituloFormulario(false);
    
    if($nombres) $nombres.focus();
}

if($btnCancelar) {
    $btnCancelar.addEventListener("click", (e) => {
        e.preventDefault();
        limpiarFormulario();
    });
}

const $btnExportarPrincipal = document.getElementById('btnExportarPrincipal');
const $dropdownExport = document.getElementById('dropdownExport');

if ($btnExportarPrincipal) {
    $btnExportarPrincipal.addEventListener('click', function(e) {
        e.stopPropagation();
        $dropdownExport.style.display = $dropdownExport.style.display === 'block' ? 'none' : 'block';
    });
}

document.addEventListener('click', function(e) {
    if ($dropdownExport && !e.target.closest('#btnExportarPrincipal') && !e.target.closest('.dropdown-content')) {
        $dropdownExport.style.display = 'none';
    }
});

// EXPORTACIONES EXCEL / PDF (Mantengo lógica original)
document.getElementById('btnExportarExcel')?.addEventListener('click', async function(e) {
    e.preventDefault();
    $dropdownExport.style.display = 'none';
    
    // CAMBIO: Apuntamos directamente a la tabla invisible completa
    // 'tablaExportacionCompleta' es el ID que pusimos en la tabla dentro del div invisible
    const tabla = document.getElementById('tablaExportacionCompleta') || document.querySelector('#listaInvisible table');
    
    if (!tabla || tabla.rows.length <= 1) { 
        alert('No hay datos para exportar'); 
        return; 
    }
    
    const wb = XLSX.utils.table_to_book(tabla, {sheet: "Reporte General"});
    XLSX.writeFile(wb, "Reporte_Alumnos.xlsx");
    registrarAuditoriaReporte('Excel', 'Alumnos');
});

document.getElementById('btnExportarPDF')?.addEventListener('click', async function(e) {
    e.preventDefault();
    
    // Ocultar menú si existe
    if ($dropdownExport) $dropdownExport.style.display = 'none';
    
    // 1. Usar la tabla invisible como fuente de datos
    // Esto asegura que se exporten todas las columnas (incluso las que no caben en pantalla)
    const tablaFuente = document.querySelector('#listaInvisible table');
    
    if (!tablaFuente || tablaFuente.rows.length <= 1) {
        alert('No hay datos para exportar a PDF');
        return;
    }
    
    const { jsPDF } = window.jspdf;
    // Configuración Horizontal (Landscape) para que quepan muchas columnas
    const doc = new jsPDF('l', 'mm', 'a4'); 
    
    await agregarEncabezado(doc);
    
    // 2. Generar tabla automática
    doc.autoTable({
        html: tablaFuente, // Leemos directamente el HTML de la tabla oculta
        startY: 35,
        theme: 'grid',
        headStyles: { 
            fillColor: [220, 53, 69], // Rojo Fe y Alegría
            textColor: 255, 
            fontSize: 7,      // Letra pequeña para encabezados
            halign: 'center',
            valign: 'middle'
        },
        styles: { 
            fontSize: 6,      // Letra MUY pequeña (6pt) para que quepan >20 columnas
            cellPadding: 1,   // Relleno mínimo
            overflow: 'linebreak',
            valign: 'middle',
            halign: 'center'
        },
        // Ajustes finos para columnas específicas
        columnStyles: {
            0: { cellWidth: 8 },  // N° más angosto
            // Puedes ajustar otras columnas si el texto se corta mucho
        },
        margin: { top: 35, right: 5, bottom: 10, left: 5 }, // Márgenes estrechos
        
        // Pie de página
        didDrawPage: function(data) {
            let str = 'Página ' + doc.internal.getNumberOfPages();
            doc.setFontSize(8);
            let pageSize = doc.internal.pageSize;
            let pageHeight = pageSize.height ? pageSize.height : pageSize.getHeight();
            
            // Número de página a la izquierda
            doc.text(str, data.settings.margin.left, pageHeight - 5);
            
            // Fecha a la derecha
            let fecha = new Date().toLocaleDateString();
            doc.text("Generado el: " + fecha, pageSize.width - 40, pageHeight - 5);
        }
    });
    
    doc.save("Reporte_Alumnos.pdf");
    registrarAuditoriaReporte('PDF', 'Alumnos');
});

async function agregarEncabezado(doc) {
    try {
        const logoPath = 'css/feyalegria.png';
        const logoData = await getBase64ImageFromURL(logoPath);
        doc.addImage(logoData, 'PNG', 10, 5, 20, 20);
        doc.setFontSize(14); doc.text('E.T. FE Y ALEGRÍA LCDO."CÉSAR DAVID RINCÓN"', 35, 15);
        doc.setFontSize(12); doc.text('AÑO ESCOLAR 2025-2026', 35, 22);
    } catch (error) {
        doc.text('E.T. FE Y ALEGRÍA', 10, 15);
    }
}

function extraerDatosAlumnoSinRepresentante(filaAlumno) {
    const datos = { nombres: '', apellidos: '', cedulaAlumno: '', promedio: '', grado: '', genero: 'N/A', fechaNacimiento: 'N/A', peso: 'N/A', altura: 'N/A', talla: 'N/A', etnia: 'N/A', discapacidad: 'N/A', fechaIngreso: 'N/A', nacionalidad: 'N/A', email: 'N/A', telefono: 'N/A', direccion: 'N/A', estadoNacimiento: 'N/A', municipioNacimiento: 'N/A', estadoActual: 'N/A', municipioActual: 'N/A' };
    
    const celdas = filaAlumno.querySelectorAll("td");
    datos.nombres = celdas[1]?.textContent.trim();
    datos.apellidos = celdas[2]?.textContent.trim();
    datos.cedulaAlumno = celdas[3]?.textContent.trim();
    datos.promedio = celdas[4]?.textContent.trim();
    datos.grado = celdas[5]?.textContent.trim();
    
    const detalleRow = filaAlumno.nextElementSibling;
    if (detalleRow && detalleRow.classList.contains('detalle')) {
        const texto = detalleRow.textContent;
        // Extracción simplificada (la misma lógica de tu app3.js original)
        const getVal = (regex) => (texto.match(regex) || [])[1]?.trim() || 'N/A';
        datos.genero = getVal(/Género:\s*([^\n]+)/i);
        datos.fechaNacimiento = getVal(/Fecha Nacimiento:\s*([^\n]+)/i);
        // ... (resto de campos igual)
    }
    return datos;
}

function extraerDatosAlumnoParaPDF(filaAlumno) {
    // Similar a la función anterior pero para PDF
    return extraerDatosAlumnoSinRepresentante(filaAlumno); // Reutilizamos lógica básica
}

function getBase64ImageFromURL(url) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'Anonymous';
        img.onload = () => {
            const canvas = document.createElement('canvas'); canvas.width = img.width; canvas.height = img.height;
            canvas.getContext('2d').drawImage(img, 0, 0);
            resolve(canvas.toDataURL('image/png'));
        };
        img.onerror = reject; img.src = url;
    });
}

function mostrarNotificacionExito(esEdicion = false) {
    const notificacion = document.getElementById('notificacion-exito');
    const overlay = document.getElementById('overlay-notificacion');
    const mensaje = document.querySelector('.mensaje-exito');
    
    if (notificacion && overlay && mensaje) {
        mensaje.textContent = esEdicion ? 'Datos actualizados con éxito' : 'Alumno agregado con éxito';
        notificacion.style.display = 'block';
        overlay.style.display = 'block';
        setTimeout(() => { notificacion.style.display = 'none'; overlay.style.display = 'none'; }, 3000);
    }
}

// ==============================================================
// MODIFICACIÓN 3: Lógica del Menú Lateral y Búsquedas Dinámicas
// ==============================================================

document.addEventListener('DOMContentLoaded', function() {
    const btnMenu = document.getElementById('btn-menu');
    const menuLateral = document.getElementById('menu-lateral');
    const contenidoPrincipal = document.getElementById('contenido-principal');
    const menuBusqueda = document.querySelector('.menu-desplegable');
    const tituloBusqueda = document.querySelector('.menu-titulo');
    
    if (menuLateral && contenidoPrincipal) {
        menuLateral.classList.add('cerrado');
        contenidoPrincipal.classList.add('menu-cerrado');
    }
    
    if (btnMenu && menuLateral) {
        btnMenu.addEventListener('click', function() {
            menuLateral.classList.toggle('cerrado');
            contenidoPrincipal.classList.toggle('menu-cerrado');
            
            const icono = btnMenu.querySelector('i');
            if (menuLateral.classList.contains('cerrado')) {
                icono.className = 'fas fa-bars';
                cerrarMenuBusqueda();
            } else {
                icono.className = 'fas fa-times';
            }
        });
    }
    
    if (menuBusqueda && tituloBusqueda) {
        tituloBusqueda.addEventListener('click', function(e) {
            e.preventDefault();
            menuBusqueda.classList.toggle('abierto');
        });
        
        configurarBusquedasDinamicas();
    }
    
    // Contador de alumnos
    const observer = new MutationObserver(function(mutations) {
        mutations.forEach(function(mutation) {
            if (mutation.type === 'childList') {
                const filas = document.querySelectorAll('#tablaDatos tr[data-id]');
                const contador = document.getElementById('contador-alumnos');
                if (contador) contador.textContent = filas.length === 1 ? '1 Estudiante' : `${filas.length} Estudiantes`;
            }
        });
    });
    
    if ($tablaDatos) observer.observe($tablaDatos, { childList: true });
});

function cerrarMenuBusqueda() {
    const menuBusqueda = document.querySelector('.menu-desplegable');
    if (menuBusqueda) {
        menuBusqueda.classList.remove('abierto');
    }
}

function configurarBusquedasDinamicas() {
    const opcionesBusqueda = document.querySelectorAll('.opcion-busqueda');
    const busquedaActiva = document.getElementById('busqueda-activa');
    
    // TEMPLATES ACTUALIZADOS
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
                    <option value="Ninguna">Ninguna</option> <option value="Wayuu">Wayuu</option>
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
                    <optgroup label="Por año (General)">
                        <option value="1ro">1er año (todos)</option>
                        <option value="2do">2do año (todos)</option>
                        <option value="3ro">3er año (todos)</option>
                        <option value="4to">4to año (todos)</option>
                        <option value="5to">5to año (todos)</option>
                        <option value="6to">6to año (todos)</option>
                    </optgroup>
                    <optgroup label="Por año y sección">
                        <option value="1ro A">1ro A</option><option value="1ro B">1ro B</option><option value="1ro C">1ro C</option>
                        <option value="2do A">2do A</option><option value="2do B">2do B</option><option value="2do C">2do C</option>
                        <option value="3ro A">3ro A</option><option value="3ro B">3ro B</option><option value="3ro C">3ro C</option>
                        <option value="4to A">4to A</option><option value="4to B">4to B</option><option value="4to C">4to C</option>
                        <option value="5to A">5to A</option><option value="5to B">5to B</option><option value="5to C">5to C</option>
                        <option value="6to A">6to A</option><option value="6to B">6to B</option><option value="6to C">6to C</option>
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

    opcionesBusqueda.forEach(opcion => {
        opcion.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href && href !== '#' && !href.startsWith('javascript')) return;
            e.preventDefault();
            const tipo = this.getAttribute('data-tipo');
            cerrarMenuBusqueda();
            mostrarBusqueda(tipo);
        });
    });

    function mostrarBusqueda(tipo) {
        if (templates[tipo]) {
            busquedaActiva.innerHTML = templates[tipo];
            setTimeout(() => { asignarEventosBusqueda(tipo); }, 100);
            busquedaActiva.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }

    function asignarEventosBusqueda(tipo) {
        const btnCerrar = document.querySelector('.btn-cerrar-busqueda');
        if (btnCerrar) {
            btnCerrar.addEventListener('click', function() {
                busquedaActiva.innerHTML = '';
            });
        }
        
        // CORRECCIÓN: Usamos funciones anónimas para capturar el valor y llamar a la función real
        if (tipo === 'general') {
            document.getElementById('btnBusca')?.addEventListener('click', ejecutarBusquedaGeneral);
            document.getElementById('busca')?.addEventListener('keypress', (e) => { if(e.key === 'Enter') ejecutarBusquedaGeneral(); });
        }
        if (tipo === 'etnia') {
            document.getElementById('btnBuscaEtnia')?.addEventListener('click', () => {
                buscarPorEtnia(document.getElementById('busca_etnia').value);
            });
        }
        if (tipo === 'grado') {
            document.getElementById('btnBuscaGrado')?.addEventListener('click', () => {
                buscarPorGradoSeccion(document.getElementById('busca_grado_seccion').value);
            });
        }
        if (tipo === 'representante') {
            const accionBuscarRep = () => {
                const val = document.getElementById('busca_representante').value.trim();
                if(val) buscarPorRepresentante(val);
                else alert('Ingrese un valor');
            };
            document.getElementById('btnBuscaRepresentante')?.addEventListener('click', accionBuscarRep);
            document.getElementById('busca_representante')?.addEventListener('keypress', (e) => { if(e.key === 'Enter') accionBuscarRep(); });
        }
        
        const campo = busquedaActiva.querySelector('input, select');
        if (campo) campo.focus();
    }
}

    // Funciones ejecutoras
    function ejecutarBusquedaGeneral() {
    const terminoInput = document.getElementById('busca')?.value.trim().toLowerCase();
    if (!terminoInput) { alert('Ingrese un término'); return; }

    // 1. Dividir lo que escribe el usuario por espacios
    const palabrasBusqueda = terminoInput.split(/\s+/);

    const resultados = datosAlumnosLocal.filter(a => {
        // 2. Unir todos los datos del alumno en una sola cadena para buscar
        const datosCompletos = `${a.nombres} ${a.apellidos} ${a.cedula_alumno || ''}`.toLowerCase();
        
        // 3. Verificar que TODAS las palabras escritas estén presentes
        return palabrasBusqueda.every(palabra => datosCompletos.includes(palabra));
    });

    actualizarAmbasTablas(resultados, `No se encontraron resultados para "${terminoInput}"`);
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

function buscarPorRepresentante(termino) {
    if (!termino) return;
    
    const term = termino.toLowerCase().trim();
    // 1. Dividir búsqueda por espacios
    const palabrasBusqueda = term.split(/\s+/);
    
    const resultados = datosAlumnosLocal.filter(a => {
        if (!a.representante) return false;
        
        const rep = a.representante;
        // 2. Unir datos del representante
        const datosRep = `${rep.nombre} ${rep.apellido} ${rep.cedula_representante || ''}`.toLowerCase();
        
        // 3. Verificar que coincidan todas las palabras
        return palabrasBusqueda.every(palabra => datosRep.includes(palabra));
    });
    
    actualizarAmbasTablas(resultados, `No se encontraron alumnos asociados al representante "${termino}"`);
}

// --- NUEVA FUNCIÓN AUXILIAR PARA EVITAR REPETIR CÓDIGO ---
function actualizarAmbasTablas(datos, mensajeError = "No se encontraron registros") {
    if (datos.length === 0) {
        $tablaDatos.innerHTML = `<tr><td colspan="7" style="text-align:center;">${mensajeError}</td></tr>`;
        if($invisible_table) $invisible_table.innerHTML = "";
    } else {
        llenarTablaConAnimacion(datos);
        llenarTablaInvisible(datos);
    }
}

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

// INICIALIZACIÓN FINAL
cargarAlumnos()
cargarAlumnosTablaInvisible()
cargarRepresentantes()
limpiarFormulario()