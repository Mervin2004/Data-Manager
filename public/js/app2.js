// ==========================================
// SISTEMA DE EXPIRACIÓN DE SESIÓN
// ==========================================

class TemporizadorSesion {
    constructor() {
        this.tiempoInactivo = 0;
        this.tiempoMaximoInactivo = 5 * 60 * 1000;
        this.tiempoAlerta = 4 * 60 * 1000; 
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
    
    async actualizarActividadServidor() {
        // Quitamos el 'return;' y usamos la ruta correcta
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
    
    async verificarSesionServidor(forzar = false) {
        // Quitamos el 'return;' 
        const tiempoDesdeUltimaVerificacion = Date.now() - this.ultimoPing;
        if (!forzar && tiempoDesdeUltimaVerificacion < 20000) {
            return;
        }
        
        try {
            // Usamos la ruta correcta de Laravel
            const response = await fetch('/check-session?' + new URLSearchParams({
                _: Date.now()
            }), {
                method: 'GET',
                headers: {
                    'Cache-Control': 'no-cache',
                    'Pragma': 'no-cache'
                },
                credentials: 'same-origin'
            });
            
            if (!response.ok) {
                throw new Error('Error en respuesta del servidor');
            }
            
            const data = await response.json();
            
            if (!data.activa) {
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
        if (!this.usuarioEstaAutenticado()) {
            return;
        }
        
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
        if (!this.usuarioEstaAutenticado()) {
            return;
        }
        
        const ultimaActividad = localStorage.getItem('ultimaActividad');
        
        if (ultimaActividad) {
            const tiempoTranscurrido = Date.now() - parseInt(ultimaActividad);
            const tiempoMaximo = 5 * 60 * 1000;
            
            if (tiempoTranscurrido > tiempoMaximo) {
                localStorage.removeItem('ultimaActividad');
                sessionStorage.removeItem('formularioTemporalRepresentantes');
                return;
            }
            
            this.reiniciarTemporizador();
        } else {
            this.reiniciarTemporizador();
        }
        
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
        
        const btnContinuar = document.getElementById('btn-continuar-sesion');
        
        btnContinuar.addEventListener('click', () => {
            this.reiniciarTemporizador();
        });
    }
    
    actualizarTiempoRestante() {
        const tiempoElement = document.getElementById('tiempo-restante');
        if (tiempoElement) {
            const minutos = Math.floor(this.tiempoRestante / 60);
            const segundos = this.tiempoRestante % 60;
            
            tiempoElement.textContent = minutos + ':' + segundos.toString().padStart(2, '0');
            
            if (this.tiempoRestante <= 60) {
                tiempoElement.style.color = '#ff6b6b';
                tiempoElement.style.animation = 'pulse 0.5s infinite alternate';
            } else if (this.tiempoRestante <= 30) {
                tiempoElement.style.color = '#ff0000';
                tiempoElement.style.animation = 'pulse 0.3s infinite alternate';
            } else {
                tiempoElement.style.color = '';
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
        this.quitarAlerta();
        this.guardarDatosTemporales();
        this.redirigirALogin();
    }
    
    redirigirALogin() {
        console.log('Redirigiendo por inactividad...');
        
        localStorage.removeItem('ultimaActividad');
        sessionStorage.removeItem('formularioTemporalAlumnos');
        
        window.location.href = '/sesion-expirada';
    }
    
    guardarDatosTemporales() {
        const formulario = document.getElementById('frmrepresentantes');
        if (formulario) {
            const formData = new FormData(formulario);
            const datos = {};
            for (let [key, value] of formData.entries()) {
                if (key !== 'foto_representante' && value !== '') {
                    datos[key] = value;
                }
            }
            if (Object.keys(datos).length > 0) {
                sessionStorage.setItem('formularioTemporalRepresentantes', JSON.stringify(datos));
            }
        }
    }
    
    destruir() {
        this.limpiarEventListeners();
        window.temporizadorSesion = null;
    }
}

// ==========================================
// FUNCIONALIDAD PRINCIPAL DE REPRESENTANTES
// ==========================================

// Variables globales
const URLbase2 = "/api/representantes";
const URLfotos = "/fotos/";

// --- AGREGAR ESTA LÍNEA (CRÍTICA PARA LA VELOCIDAD) ---
let datosRepresentantesLocal = []; 
// -----------------------------------------------------

const $tablaDatos = document.getElementById("tablaDatos");
const $nombre = document.getElementById("nombre");
const $apellido = document.getElementById("apellido");
const $cedula_representante = document.getElementById("cedula_representante");
const $email_representante = document.getElementById("email_representante");
const $telefono_representante = document.getElementById("telefono_representante");
const $genero_representante = document.getElementById("genero_representante");
const $fecha_de_nacimiento_representante = document.getElementById("fecha_de_nacimiento_representante");
const $direccion_representante = document.getElementById("direccion_representante");
const $nacionalidad_representante = document.getElementById("nacionalidad_representante");
const $id_representante = document.getElementById("id_representante");
const $foto_representante = document.getElementById("foto_representante");
const $btnOk = document.getElementById("btnOk");
const $btnCancelar = document.getElementById("btnCancelar");
const $imgDefault = document.getElementById("imgDefault");
const $frmrepresentantes = document.getElementById("frmrepresentantes");
const $btnBusca = document.getElementById("btnBusca");
const $busca = document.getElementById("busca");
const $listaInvisible = document.getElementById("listaInvisible");
const BACKEND_BASE_URL = "/api/";

let eliminacionEnProgreso = false;

// Luego en la función eliminarRepresentante:
async function eliminarRepresentante(id, nombre = '') {
    console.log('=== ELIMINAR REPRESENTANTE FUNCIÓN INICIADA ===');
    console.log('ID:', id, 'Nombre:', nombre);
    
    // Prevenir clics múltiples
    if (eliminacionEnProgreso) {
        console.log('Eliminación ya en progreso, ignorando clic');
        return;
    }
    
    eliminacionEnProgreso = true;
    
    try {
        // Primero verificar si hay alumnos asociados ANTES de mostrar cualquier confirmación
        console.log('🔍 Verificando alumnos asociados para ID:', id);
        
        // Llamar a la función que verifica alumnos asociados
        await mostrarAlertaAlumnosAsociados(nombre, id);
        
    } catch (error) {
        console.error('Error en eliminarRepresentante:', error);
        alert('Error al verificar datos del representante: ' + error.message);
    } finally {
        // Restaurar estado
        setTimeout(() => {
            eliminacionEnProgreso = false;
        }, 1000);
    }
}

async function mostrarAlertaAlumnosAsociados(nombreRepresentante, idRepresentante) {
    console.log('=== MOSTRAR ALERTA ALUMNOS ASOCIADOS ===');
    console.log('Nombre:', nombreRepresentante, 'ID:', idRepresentante);
    
    try {
        // Primero verificar si hay alumnos asociados
        console.log('🔍 Verificando alumnos asociados para ID:', idRepresentante);
        
        const response = await fetch(`${BACKEND_BASE_URL}representantes/alumnos-asociados/${idRepresentante}`);
        
        if (!response.ok) {
            throw new Error('Error al verificar alumnos asociados');
        }
        
        const alumnosAsociados = await response.json();
        console.log('Alumnos asociados encontrados:', alumnosAsociados);
        
        if (alumnosAsociados.length > 0) {
            // Hay alumnos asociados, mostrar alerta de advertencia
            mostrarAlertaFinal(nombreRepresentante, idRepresentante, alumnosAsociados);
        } else {
            // No hay alumnos asociados, proceder con eliminación
            console.log('No hay alumnos asociados, procediendo con eliminación...');
            
            // Mostrar confirmación final
            if (confirm(`¿Está seguro de eliminar al representante "${nombreRepresentante}"?`)) {
                procederConEliminacion(idRepresentante, nombreRepresentante);
            } else {
                console.log('Eliminación cancelada por el usuario');
            }
        }
        
    } catch (error) {
        console.error('Error al verificar alumnos asociados:', error);
        
        // En caso de error, preguntar si quiere eliminar igualmente
        const confirmar = confirm(`Error al verificar alumnos asociados: ${error.message}\n\n¿Desea intentar eliminar el representante "${nombreRepresentante}" de todas formas?`);
        
        if (confirmar) {
            procederConEliminacion(idRepresentante, nombreRepresentante);
        }
    }
}

// Carga inicial optimizada: Guarda en memoria
const cargarRepresentantes = () => {
    console.log('Cargando representantes...');
    fetch(URLbase2)
    .then(r => r.json())
    .then(datos => {
        datosRepresentantesLocal = datos; // <--- GUARDAMOS EN MEMORIA
        llenarTablaConAnimacion(datos);
    })
    .catch(error => console.error("Error cargando representantes:", error));
}

// Función para llenar la tabla con animaciones
function llenarTablaConAnimacion(datos) {
    let acum = "";
    datos.forEach(d => {
        acum += `<tr data-id=${d.id_representante} class="fila-nueva"> 
            <td><img src="${URLfotos + d.foto_representante}" class="fotico"></td>
            <td>${d.nombre}</td>
            <td>${d.apellido}</td>
            <td>${d.cedula_representante}</td>
            <td>${d.telefono_representante}</td>
            <td>
                <button class="mostrar-detalle btnAccion"><i class="fas fa-eye"></i> Detalles</button>
                <button class="btnEditar btnAccion" title="Editar a ${d.nombre}"><i class="fas fa-pencil-alt"></i> Editar</button>
                <button class="btnBorrar btnAccion" title="Borrar a ${d.nombre}"><i class="fas fa-trash"></i> Borrar</button>
            </td>
        </tr>
        <tr class="detalle">
            <td colspan="6">
                <div class="detalle-contenido">
                    <div class="detalle-representante">
                        <h3><i class="fas fa-user-friends"></i> Información del Representante</h3>
                        <div class="detalle-grid">
                            <div class="detalle-item"><strong>Email:</strong> ${d.email_representante}</div>
                            <div class="detalle-item"><strong>Género:</strong> ${d.genero_representante}</div>
                            <div class="detalle-item"><strong>Fecha Nacimiento:</strong> ${d.fecha_de_nacimiento_representante}</div>
                            <div class="detalle-item"><strong>Dirección:</strong> ${d.direccion_representante}</div>
                            <div class="detalle-item"><strong>Nacionalidad:</strong> ${d.nacionalidad_representante}</div>
                        </div>
                    </div>
                </div>
            </td>
        </tr>`;
    });
    $tablaDatos.innerHTML = acum;
    agregarEventosMostrarDetalle();
    
    // Animar filas nuevas
    setTimeout(() => {
        document.querySelectorAll('.fila-nueva').forEach(fila => {
            fila.style.opacity = '0';
            fila.style.transform = 'translateY(20px)';
            fila.style.transition = 'all 0.5s ease';
            
            setTimeout(() => {
                fila.style.opacity = '1';
                fila.style.transform = 'translateY(0)';
                fila.classList.remove('fila-nueva');
            }, 100);
        });
    }, 100);
}

// Función para agregar eventos a los botones de detalles
const agregarEventosMostrarDetalle = () => {
    const botonesMostrarDetalle = document.querySelectorAll(".mostrar-detalle");
    
    botonesMostrarDetalle.forEach(boton => {
        // Remover listeners previos para evitar duplicados
        const nuevoBoton = boton.cloneNode(true);
        boton.parentNode.replaceChild(nuevoBoton, boton);
        
        // Agregar el nuevo event listener
        nuevoBoton.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            const filaBoton = e.target.closest("tr");
            if (!filaBoton) return;
            
            const filaDetalle = filaBoton.nextElementSibling;
            if (!filaDetalle || !filaDetalle.classList.contains("detalle")) return;
            
            const estabaAbierto = filaDetalle.style.display === "table-row";
            
            // Cerrar todos los detalles primero
            document.querySelectorAll(".detalle").forEach(detalle => {
                detalle.style.display = "none";
            });
            
            // Si el detalle clickeado NO estaba abierto, lo mostramos
            if (!estabaAbierto) {
                filaDetalle.style.display = "table-row";
                
                // Agregar animación suave
                filaDetalle.style.opacity = '0';
                filaDetalle.style.transform = 'translateY(-10px)';
                filaDetalle.style.transition = 'all 0.3s ease';
                
                setTimeout(() => {
                    filaDetalle.style.opacity = '1';
                    filaDetalle.style.transform = 'translateY(0)';
                }, 10);
            }
        });
    });
};

// ==========================================
// BOTÓN GUARDAR CORREGIDO
// ==========================================
$btnOk.addEventListener("click", (e) => {
    e.preventDefault();
    if (!$frmrepresentantes.reportValidity()) return;

    const data = new FormData($frmrepresentantes);
    const id = document.getElementById("id_representante").value;
    const esEdicion = parseInt(id) > 0;
    
    // Si es edición usamos la ruta con ID, si no la ruta base
    const url = esEdicion ? `${URLbase2}/${id}` : URLbase2;

    $btnOk.value = "Guardando..."; 
    $btnOk.disabled = true;

    fetch(url, { method: "POST", body: data })
    .then(async r => {
        const text = await r.text();
        if (!r.ok) throw new Error(text);
        return JSON.parse(text);
    })
    .then(respuesta => {
        if (respuesta.error) throw new Error(respuesta.error);
        
        // --- ACTUALIZACIÓN INSTANTÁNEA ---
        const repGuardado = respuesta.representante || respuesta.data || respuesta;
        
        // Seguro de vida: Si el dato viene vacío, abortamos antes de dañar la tabla
        if (!repGuardado || !repGuardado.id_representante) {
            throw new Error("Error de conexión: El representante no se guardó en la base de datos.");
        }
        
        if (esEdicion) {
            // Buscamos y reemplazamos en memoria
            const index = datosRepresentantesLocal.findIndex(r => r.id_representante == repGuardado.id_representante);
            if (index !== -1) datosRepresentantesLocal[index] = repGuardado;
        } else {
            // Agregamos al final
            datosRepresentantesLocal.push(repGuardado);
            // Opcional: Reordenar alfabéticamente
            datosRepresentantesLocal.sort((a, b) => a.nombre.localeCompare(b.nombre));
        }
        
        llenarTablaConAnimacion(datosRepresentantesLocal); // Repintar tabla
        
        limpiarFormulario();
        if(modal) modal.style.display = "none";
        mostrarNotificacionExito(esEdicion);
    })
    .catch(err => {
        try {
            const obj = JSON.parse(err.message);
            alert(obj.error || obj.message || "Error al guardar");
        } catch { alert(err.message || "Error desconocido"); }
    })
    .finally(() => { 
        $btnOk.value = esEdicion ? "Editar" : "Agregar"; 
        $btnOk.disabled = false; 
    });
});

const modal = document.getElementById("formulario");
const btnAbrirFormulario = document.getElementById("btnAbrirFormulario");
const span = document.getElementsByClassName("close")[0];

btnAbrirFormulario.onclick = function() {
    limpiarFormulario();
    modal.style.display = "block";
}

span.onclick = function() {
    modal.style.display = "none";
}

window.onclick = function(event) {
    if (event.target == modal) {
        modal.style.display = "none";
    }
}

$tablaDatos.addEventListener("click", (e) => {
    const fila = e.target.closest('tr[data-id]');
    if (!fila) return;
    const id = fila.dataset.id;

    // --- EDITAR (OPTIMIZADO) ---
    if (e.target.closest('.btnEditar')) {
        // 1. Buscamos en la memoria local (¡Velocidad extrema!)
        const rep = datosRepresentantesLocal.find(r => r.id_representante == id);
        
        if (rep) {
            mostrarDatosRepresentanteEnFormulario(rep);
            modal.style.display = "block";
        } else {
            // Fallback: Si por alguna razón no está en memoria, pedimos al servidor
            fetch(URLbase2 + "id/" + id)
                .then(r => r.json())
                .then(d => {
                    mostrarDatosRepresentanteEnFormulario(Array.isArray(d) ? d[0] : d);
                    modal.style.display = "block";
                });
        }
    }

    // --- BORRAR ---
    if (e.target.closest('.btnBorrar')) {
        const nombre = fila.cells[1]?.textContent;
        // Verificamos localmente si tiene alumnos antes de molestar al servidor
        const rep = datosRepresentantesLocal.find(r => r.id_representante == id);
        
        if (rep && rep.alumnos && rep.alumnos.length > 0) {
            mostrarAlertaFinal(rep.nombre, id, rep.alumnos);
        } else {
            if(confirm(`¿Eliminar a ${nombre}?`)) procederConEliminacion(id, nombre);
        }
    }
});

function mostrarDatosRepresentanteEnFormulario(m) {
    // 1. Obtener el objeto de datos (maneja si viene como array u objeto)
    const datos = Array.isArray(m) ? m[0] : m;
    
    console.log("📝 Cargando datos en formulario. ID:", datos.id_representante);

    // 2. BUSCAR EL CAMPO OCULTO DIRECTAMENTE EN EL DOM
    const inputId = document.getElementById("id_representante");
    if (!inputId) {
        console.error("❌ ERROR FATAL: No se encuentra el campo <input id='id_representante'> en el HTML");
        return;
    }

    // 3. ASIGNAR EL VALOR
    inputId.value = datos.id_representante;
    
    // 4. Llenar el resto de campos usando referencias directas
    document.getElementById("nombre").value = datos.nombre || '';
    document.getElementById("apellido").value = datos.apellido || '';
    document.getElementById("cedula_representante").value = datos.cedula_representante || '';
    document.getElementById("email_representante").value = datos.email_representante || '';
    document.getElementById("telefono_representante").value = datos.telefono_representante || '';
    document.getElementById("genero_representante").value = datos.genero_representante || 'Masculino';
    document.getElementById("fecha_de_nacimiento_representante").value = datos.fecha_de_nacimiento_representante || '';
    document.getElementById("direccion_representante").value = datos.direccion_representante || '';
    document.getElementById("nacionalidad_representante").value = datos.nacionalidad_representante || '';
    
    // 5. Manejo de la foto
    const imgDef = document.getElementById("imgDefault");
    if (datos.foto_representante && imgDef) {
        imgDef.src = URLfotos + datos.foto_representante;
    }

    // 6. Cambiar el texto del botón y título
    const btn = document.getElementById("btnOk");
    if (btn) btn.value = "Editar";
    
    actualizarTituloFormulario(true);
}

$foto_representante.addEventListener("change",() =>{
    $imgDefault.src = URL.createObjectURL($foto_representante.files[0])
})

function limpiarFormulario(){
    $nombre.value = ""
    $apellido.value = ""
    $cedula_representante.value = ""
    $email_representante.value = ""
    $telefono_representante.value = ""
    $genero_representante.value = ""
    $fecha_de_nacimiento_representante.value = ""
    $direccion_representante.value = ""
    $nacionalidad_representante.value = ""
    $foto_representante.value = ""
    $imgDefault.src = "css/default.png"
    $id_representante.value = -1
    $btnOk.value = "Agregar"  
    $nombre.focus()
    
    // Actualizar título del formulario
    actualizarTituloFormulario(false);
}

function actualizarTituloFormulario(esEdicion = false) {
    const titulo = document.getElementById('titulo-accion');
    if (titulo) {
        titulo.textContent = esEdicion ? 'Editar Representante' : 'Agregar Nuevo Representante';
    }
}

$btnCancelar.addEventListener("click",(e)=>{
    e.preventDefault();
    limpiarFormulario();
})

document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 DOM completamente cargado');
    
    // Inicializar temporizador de sesión
    new TemporizadorSesion();
    
    // Cargar representantes SOLO en representantes.php
    if (window.location.pathname.includes('representantes.php')) {
        console.log('📋 Cargando datos de representantes...');
        
        cargarRepresentantes();
        limpiarFormulario();
    }
    
    // Restaurar datos del formulario si existen
    const datosTemporales = sessionStorage.getItem('formularioTemporalRepresentantes');
    if (datosTemporales) {
        try {
            const datos = JSON.parse(datosTemporales);
            const formulario = document.getElementById('frmrepresentantes');
            if (formulario) {
                Object.keys(datos).forEach(key => {
                    const campo = formulario.querySelector('[name="' + key + '"]');
                    if (campo) {
                        campo.value = datos[key];
                    }
                });
            }
            sessionStorage.removeItem('formularioTemporalRepresentantes');
        } catch (e) {
            console.error('Error al restaurar datos temporales:', e);
        }
    }
});

// Funciones para animaciones y notificaciones
function mostrarNotificacionExito(esEdicion = false) {
    const notificacion = document.getElementById('notificacion-exito');
    const overlay = document.getElementById('overlay-notificacion');
    const mensaje = document.querySelector('.mensaje-exito');
    
    if (notificacion && overlay && mensaje) {
        if (esEdicion) {
            mensaje.textContent = 'Datos del representante actualizados con éxito';
        } else {
            mensaje.textContent = 'Representante agregado con éxito';
        }
        
        notificacion.style.display = 'block';
        overlay.style.display = 'block';
        
        setTimeout(() => {
            notificacion.style.display = 'none';
            overlay.style.display = 'none';
        }, 3000);
    }
}

function mostrarNotificacionEliminacion() {
    const notificacion = document.getElementById('notificacion-eliminacion');
    const overlay = document.getElementById('overlay-eliminacion');
    const mensaje = document.querySelector('.mensaje-eliminacion');
    
    if (notificacion && overlay && mensaje) {
        // Mostrar notificación
        notificacion.style.display = 'block';
        overlay.style.display = 'block';
        
        // Animar la flecha
        const checkPath = notificacion.querySelector('.check-path-eliminacion');
        if (checkPath) {
            // Resetear animación
            checkPath.style.strokeDasharray = '50';
            checkPath.style.strokeDashoffset = '50';
            checkPath.style.animation = 'none';
            
            // Forzar reflow para reiniciar animación
            void checkPath.offsetWidth;
            
            // Aplicar animación
            checkPath.style.animation = 'dibujarIcono 0.8s ease-out forwards';
        }
        
        // Ocultar después de 3 segundos
        setTimeout(() => {
            notificacion.style.display = 'none';
            overlay.style.display = 'none';
            
            // Resetear la animación
            if (checkPath) {
                checkPath.style.animation = '';
            }
        }, 3000);
    } else {
        // Fallback si no se encuentra la notificación
        alert('Representante eliminado con éxito');
    }
}

// ==========================================
// FUNCIONES AUXILIARES
// ==========================================

function mostrarAlertaFinal(nombreRepresentante, idRepresentante, alumnosAsociados) {
    // Cerrar alertas existentes
    document.querySelectorAll('.alerta-personalizada, .overlay-alerta').forEach(el => el.remove());
    
    // Crear overlay
    const overlay = document.createElement('div');
    overlay.className = 'overlay-alerta';
    overlay.style.cssText = `
        position: fixed; top: 0; left: 0; width: 100%; height: 100%;
        background: rgba(0, 0, 0, 0.7); z-index: 1001;
    `;
    
    // Crear alerta
    const alerta = document.createElement('div');
    alerta.className = 'alerta-personalizada';
    alerta.style.cssText = `
        position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
        background: white; border-radius: 12px; box-shadow: 0 10px 30px rgba(0,0,0,0.3);
        z-index: 1002; width: 90%; max-width: 500px; max-height: 80vh; overflow-y: auto;
    `;
    
    // Contenido HTML
    alerta.innerHTML = `
        <div style="padding: 25px;">
            <div style="text-align: center; margin-bottom: 20px;">
                <div style="font-size: 60px; color: #e74c3c; margin-bottom: 10px;">
                    <i class="fas fa-exclamation-triangle"></i>
                </div>
                <strong style="display: block; color: #e74c3c; font-size: 22px;">
                    ¡NO SE PUEDE ELIMINAR!
                </strong>
                <div style="color: #666; font-size: 14px; margin-top: 5px;">
                    Representante: <strong>${nombreRepresentante}</strong>
                </div>
            </div>
            
            <div style="text-align: center; font-size: 16px; color: #333; margin-bottom: 20px;">
                Tiene <strong style="color: #e74c3c;">${alumnosAsociados.length}</strong> alumno(s) asociado(s).
            </div>
            
            <div style="background: #f8f9fa; border-radius: 8px; padding: 15px; margin: 20px 0;">
                <strong style="color: #333; display: block; margin-bottom: 10px;">
                    <i class="fas fa-users"></i> Alumnos asociados:
                </strong>
                <div style="max-height: 200px; overflow-y: auto;">
                    ${alumnosAsociados.map((alumno, index) => `
                        <div style="
                            background: white; border-radius: 6px; padding: 10px; 
                            margin-bottom: 8px; border-left: 3px solid #3498db;
                        ">
                            <strong>${alumno.nombres} ${alumno.apellidos}</strong><br>
                            <small style="color: #666;">
                                Cédula: ${alumno.cedula_alumno} | Grado: ${alumno.grado}
                            </small>
                        </div>
                    `).join('')}
                </div>
            </div>
            
            <div style="background: #fffde7; border-radius: 8px; padding: 15px; margin: 20px 0;">
                <strong style="color: #333; display: block; margin-bottom: 5px;">
                    <i class="fas fa-info-circle"></i> Para eliminar este representante:
                </strong>
                <ul style="margin: 10px 0 0 20px; color: #666;">
                    <li>Elimine primero a los alumnos asociados, o</li>
                    <li>Reasigne los alumnos a otro representante</li>
                </ul>
            </div>
            
            <div style="text-align: center; margin-top: 25px;">
                <button id="btnCerrarAlerta" style="
                    background: #95a5a6; color: white; border: none; 
                    padding: 12px 30px; font-size: 16px; border-radius: 6px; 
                    cursor: pointer;
                ">
                    <i class="fas fa-times"></i> Entendido
                </button>
            </div>
        </div>
    `;
    
    // Agregar al DOM
    document.body.appendChild(overlay);
    document.body.appendChild(alerta);
    
    // Configurar botón de cierre
    document.getElementById('btnCerrarAlerta').addEventListener('click', () => {
        overlay.remove();
        alerta.remove();
    });
    
    // Cerrar al hacer clic en overlay
    overlay.addEventListener('click', () => {
        overlay.remove();
        alerta.remove();
    });
    
    alerta.addEventListener('click', (e) => e.stopPropagation());
}

// Función para limpiar almacenamiento
function limpiarAlmacenamientoResaltado() {
    sessionStorage.removeItem('representanteParaResaltar');
    sessionStorage.removeItem('nombreRepresentanteParaResaltar');
    localStorage.removeItem('ultimoRepresentanteResaltar');
    localStorage.removeItem('ultimoNombreRepresentanteResaltar');
}

// Función que continúa con el proceso de eliminación
function procederConEliminacion(id, nombre) {
    const fila = document.querySelector(`tr[data-id="${id}"]`);
    if(fila) fila.style.opacity = '0.3';

    fetch(URLbase2 + "/" + id, { // <--- LE AGREGAMOS EL SLASH AQUÍ
        method: "DELETE", 
        headers: {'Content-Type': 'application/json'} 
    })
    .then(async r => {
        if (!r.ok) {
            const txt = await r.text();
            throw new Error(txt); 
        }
        return r.json();
    })
    .then(datos => {
        if (datos.error) throw new Error(datos.error);
        
        // Actualizar memoria local (Filtramos para quitar el eliminado)
        datosRepresentantesLocal = datosRepresentantesLocal.filter(r => r.id_representante != id);
        
        llenarTablaConAnimacion(datosRepresentantesLocal);
        mostrarNotificacionEliminacion();
    })
    .catch(err => {
        if(fila) fila.style.opacity = '1';
        try {
            const obj = JSON.parse(err.message);
            if(obj.error && obj.error.includes('alumnos asociados')) {
                // Si falla por seguridad, intentamos mostrar quiénes son los alumnos
                const rep = datosRepresentantesLocal.find(r => r.id_representante == id);
                if(rep && rep.alumnos) mostrarAlertaFinal(nombre, id, rep.alumnos);
                else alert("No se puede eliminar: tiene alumnos asociados.");
            } else {
                alert(obj.error || "Error al eliminar");
            }
        } catch { alert("Error al eliminar el representante."); }
    });
}


// ==========================================
// CONTROL DE MENÚ Y BÚSQUEDAS
// ==========================================

document.addEventListener('DOMContentLoaded', function() {
    
    // 1. Inicializar Temporizador de Sesión
    new TemporizadorSesion();
    
    const btnMenu = document.getElementById('btn-menu');
    const menuLateral = document.getElementById('menu-lateral');
    const contenidoPrincipal = document.getElementById('contenido-principal');
    const menuBusqueda = document.querySelector('.menu-desplegable');
    const tituloBusqueda = document.querySelector('.menu-titulo');
    
    // 2. Control del Menú Lateral
    if (btnMenu && menuLateral) {
        btnMenu.onclick = function(e) {
            e.preventDefault();
            menuLateral.classList.toggle('cerrado');
            
            if (contenidoPrincipal) {
                contenidoPrincipal.classList.toggle('menu-cerrado');
            }
            
            // Actualizar ícono
            const icono = btnMenu.querySelector('i');
            if (icono) {
                if (menuLateral.classList.contains('cerrado')) {
                    icono.className = 'fas fa-bars';
                    cerrarMenuBusqueda(); // Si cerramos el lateral, cerramos el submenú
                } else {
                    icono.className = 'fas fa-times';
                }
            }
        };
    }
    
    // 3. Control del Menú de Búsqueda
    if (menuBusqueda && tituloBusqueda) {
        tituloBusqueda.onclick = function(e) {
            e.preventDefault();
            
            // Si el menú lateral está cerrado, lo abrimos a la fuerza para ver las opciones
            if (menuLateral.classList.contains('cerrado')) {
                menuLateral.classList.remove('cerrado');
                if (contenidoPrincipal) contenidoPrincipal.classList.remove('menu-cerrado');
                
                // Actualizamos el ícono del menú principal a 'X'
                const btnIcon = btnMenu.querySelector('i');
                if (btnIcon) btnIcon.className = 'fas fa-times';
            }

            menuBusqueda.classList.toggle('abierto');
        };
        
        configurarBusquedasDinamicas();
    }
    
    // 4. Carga de Datos y Configuración Inicial
    if (window.location.pathname.includes('representantes') || document.getElementById('tablaDatos')) {
        cargarRepresentantes();
        limpiarFormulario();
        
        // Iniciar el contador (esperamos un poco a que carguen los datos)
        setTimeout(actualizarContador, 500);
        
        // Observador para actualizar el contador si la tabla cambia (al buscar o filtrar)
        const tabla = document.getElementById('tablaDatos');
        if(tabla) {
            const observer = new MutationObserver(actualizarContador);
            observer.observe(tabla, { childList: true });
        }
    }
    
    // 5. Restaurar datos temporales (Recuperación ante fallos/recargas)
    restaurarDatosTemporales();
});

// Función para actualizar el contador correctamente
function actualizarContador() {
    const filas = document.querySelectorAll('#tablaDatos tr[data-id]');
    const contador = document.getElementById('contador-representantes'); // ID CORRECTO
    
    if (contador) {
        const cantidad = filas.length;
        contador.textContent = cantidad === 1 ? '1 Representante' : `${cantidad} Representantes`;
    }
}

function cerrarMenuBusqueda() {
    const menuBusqueda = document.querySelector('.menu-desplegable');
    if (menuBusqueda) menuBusqueda.classList.remove('abierto');
}

function restaurarDatosTemporales() {
    const datosTemporales = sessionStorage.getItem('formularioTemporalRepresentantes');
    if (datosTemporales) {
        try {
            const datos = JSON.parse(datosTemporales);
            const formulario = document.getElementById('frmrepresentantes');
            if (formulario) {
                Object.keys(datos).forEach(key => {
                    const campo = formulario.querySelector('[name="' + key + '"]');
                    if (campo) campo.value = datos[key];
                });
            }
            sessionStorage.removeItem('formularioTemporalRepresentantes');
        } catch (e) { console.error(e); }
    }
}

function configurarBusquedasDinamicas() {
    const opcionesBusqueda = document.querySelectorAll('.opcion-busqueda');
    const busquedaActiva = document.getElementById('busqueda-activa');
    
    const templates = {
        general: `
            <div class="busqueda activa">
                <input type="text" id="busca" placeholder="Buscar por nombre, apellido o cédula...">
                <button id="btnBusca" class="boton"><i class="fas fa-search"></i> Buscar</button>
                <button class="boton btn-cerrar-busqueda"><i class="fas fa-times"></i></button>
            </div>`,
        'por-alumno': `
            <div class="busqueda activa">
                <input type="text" id="busca-alumno" placeholder="Nombre o cédula del alumno...">
                <button id="btnBuscaAlumno" class="boton"><i class="fas fa-search"></i> Buscar</button>
                <button class="boton btn-cerrar-busqueda"><i class="fas fa-times"></i></button>
            </div>`
    };

    opcionesBusqueda.forEach(op => {
        op.onclick = function(e) {
            e.preventDefault();
            const tipo = this.dataset.tipo;
            cerrarMenuBusqueda();
            
            if(templates[tipo]) {
                busquedaActiva.innerHTML = templates[tipo];
                // Timeout para asegurar que el DOM existe antes de asignar eventos
                setTimeout(() => asignarEventosBusqueda(tipo), 50);
            }
        };
    });

    function asignarEventosBusqueda(tipo) {
        const btnCerrar = document.querySelector('.btn-cerrar-busqueda');
        if(btnCerrar) btnCerrar.onclick = () => busquedaActiva.innerHTML = '';

        if(tipo === 'general') {
            const btn = document.getElementById('btnBusca');
            const inp = document.getElementById('busca');
            if(btn) btn.onclick = ejecutarBusquedaGeneral;
            if(inp) {
                inp.onkeypress = (e) => { if(e.key==='Enter') ejecutarBusquedaGeneral(); };
                inp.focus();
            }
        } else {
            const btn = document.getElementById('btnBuscaAlumno');
            const inp = document.getElementById('busca-alumno');
            if(btn) btn.onclick = ejecutarBusquedaPorAlumno;
            if(inp) {
                inp.onkeypress = (e) => { if(e.key==='Enter') ejecutarBusquedaPorAlumno(); };
                inp.focus();
            }
        }
    }
}

// --- BÚSQUEDAS RÁPIDAS INTELIGENTES (Split + Every) ---

function ejecutarBusquedaGeneral() {
    const terminoInput = document.getElementById('busca')?.value.trim().toLowerCase();
    if (!terminoInput) { alert('Ingrese un término'); return; }

    const palabrasBusqueda = terminoInput.split(/\s+/);

    const resultados = datosRepresentantesLocal.filter(r => {
        const datosCompletos = `${r.nombre} ${r.apellido} ${r.cedula_representante}`.toLowerCase();
        return palabrasBusqueda.every(palabra => datosCompletos.includes(palabra));
    });

    actualizarTabla(resultados, `No se encontraron resultados para "${terminoInput}"`);
}

function ejecutarBusquedaPorAlumno() {
    const terminoInput = document.getElementById('busca-alumno')?.value.trim().toLowerCase();
    if (!terminoInput) { alert('Ingrese datos del alumno'); return; }

    const palabrasBusqueda = terminoInput.split(/\s+/);

    const resultados = datosRepresentantesLocal.filter(rep => {
        if (!rep.alumnos || rep.alumnos.length === 0) return false;
        
        return rep.alumnos.some(alumno => {
            const datosAlumno = `${alumno.nombres} ${alumno.apellidos} ${alumno.cedula_alumno}`.toLowerCase();
            return palabrasBusqueda.every(palabra => datosAlumno.includes(palabra));
        });
    });

    actualizarTabla(resultados, `No se encontraron representantes para el alumno "${terminoInput}"`);
}

function actualizarTabla(datos, mensajeVacio) {
    if (datos.length === 0) {
        $tablaDatos.innerHTML = `<tr><td colspan="6" style="text-align:center;">${mensajeVacio}</td></tr>`;
    } else {
        llenarTablaConAnimacion(datos);
    }
}

// --- EVENTOS DE CIERRE DE VENTANA Y LIMPIEZA ---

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