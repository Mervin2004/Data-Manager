// gestion_usuarios.js - Funcionalidades específicas para la gestión de usuarios

class TemporizadorSesionGestion {
    constructor() {
        this.tiempoInactivo = 0;
        this.tiempoMaximoInactivo = 5 * 60 * 1000;
        this.tiempoAlerta = 4 * 60 * 1000;
        this.alertaMostrada = false;
        this.tiempoRestante = 60;
        
        this.iniciarTemporizador();
        this.verificarSesionAlCargar();
    }
    
    iniciarTemporizador() {
        const eventos = ['mousedown','click','keydown','scroll','touchstart'];
        
        eventos.forEach(evento => {
            document.addEventListener(evento, () => this.reiniciarTemporizador(), { passive: true });
        });
        
        this.intervalId = setInterval(() => this.verificarSesion(), 1000);
    }
    
    reiniciarTemporizador() {
        this.tiempoInactivo = 0;
        this.alertaMostrada = false;
        this.tiempoRestante = 60;
        this.quitarAlerta();
        
        if (this.usuarioEstaAutenticado()) {
            localStorage.setItem('ultimaActividadGestion', Date.now().toString());
        }
    }
    
    usuarioEstaAutenticado() {
        const tieneClaseLoggedIn = document.body.classList.contains('loggedin');
        const variablePHPLoggedIn = typeof phpLoggedIn !== 'undefined' && phpLoggedIn === true;
        return tieneClaseLoggedIn && variablePHPLoggedIn;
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
        const ultimaActividad = localStorage.getItem('ultimaActividadGestion');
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
        
        const ultimaActividad = localStorage.getItem('ultimaActividadGestion');
        if (ultimaActividad) {
            const tiempoTranscurrido = Date.now() - parseInt(ultimaActividad);
            const tiempoMaximo = 5 * 60 * 1000;
            if (tiempoTranscurrido > tiempoMaximo) {
                localStorage.removeItem('ultimaActividadGestion');
                return;
            }
            this.reiniciarTemporizador();
        } else {
            this.reiniciarTemporizador();
        }
    }
    
    mostrarAlerta() {
        if (document.getElementById('alerta-inactividad-gestion')) return;
        
        const alerta = document.createElement('div');
        alerta.id = 'alerta-inactividad-gestion';
        alerta.innerHTML = `
            <div class="alerta-icono">⏰</div>
            <strong class="alerta-titulo">SESIÓN POR EXPIRAR</strong>
            <div class="alerta-mensaje">
                Tu sesión se cerrará automáticamente en<br>
                <strong class="alerta-tiempo" id="tiempo-restante-gestion">1:00</strong><br>
                debido a inactividad.
            </div>
            <div class="alerta-instruccion">
                Para mantener tu sesión activa, presiona el botón "Continuar"
            </div>
            <button id="btn-continuar-sesion-gestion" class="btn-continuar">
                <span>Continuar</span>
            </button>
        `;
            
        document.body.appendChild(alerta);
        
        const overlay = document.createElement('div');
        overlay.id = 'overlay-inactividad-gestion';
        document.body.appendChild(overlay);
        
        const btnContinuar = document.getElementById('btn-continuar-sesion-gestion');
        btnContinuar.addEventListener('click', () => this.reiniciarTemporizador());
    }
    
    actualizarTiempoRestante() {
        const tiempoElement = document.getElementById('tiempo-restante-gestion');
        if (tiempoElement) {
            const minutos = Math.floor(this.tiempoRestante / 60);
            const segundos = this.tiempoRestante % 60;
            tiempoElement.textContent = minutos + ':' + segundos.toString().padStart(2, '0');
        }
    }
    
    quitarAlerta() {
        const alerta = document.getElementById('alerta-inactividad-gestion');
        const overlay = document.getElementById('overlay-inactividad-gestion');
        if (alerta) alerta.remove();
        if (overlay) overlay.remove();
    }
    
    cerrarSesion() {
        this.quitarAlerta();
        localStorage.removeItem('ultimaActividadGestion');
        
        window.location.href = '/sesion-expirada'; 
    }
}

class GestionUsuarios {
    constructor() {
        this.temporizador = new TemporizadorSesionGestion();
        this.inicializarEventos();
        this.inicializarMenu();
    }

    inicializarEventos() {
        // Eventos para pestañas
        this.configurarTabs();
        
        // Eventos para modal de edición
        this.configurarModal();
        
        // Eventos para menú desplegable
        this.configurarMenuBusqueda();
    }

    inicializarMenu() {
        const btnMenu = document.getElementById('btn-menu');
        const menuLateral = document.getElementById('menu-lateral');
        const contenidoPrincipal = document.getElementById('contenido-principal');
        
        if (btnMenu && menuLateral && contenidoPrincipal) {
            btnMenu.addEventListener('click', () => {
                menuLateral.classList.toggle('cerrado');
                contenidoPrincipal.classList.toggle('menu-cerrado');
                const icono = btnMenu.querySelector('i');
                if (menuLateral.classList.contains('cerrado')) {
                    icono.className = 'fas fa-bars';
                    this.cerrarMenuBusqueda();
                } else {
                    icono.className = 'fas fa-times';
                }
            });
        }
    }

    configurarTabs() {
        const tabs = document.querySelectorAll('.tab');
        tabs.forEach(tab => {
            tab.addEventListener('click', (e) => {
                const tabName = e.target.getAttribute('onclick')?.match(/'([^']+)'/)?.[1];
                if (tabName) {
                    this.openTab(e, tabName);
                }
            });
        });
    }

    openTab(evt, tabName) {
        console.log('Cambiando a pestaña:', tabName);
        
        // Ocultar todos los contenidos de pestaña
        const tabContents = document.querySelectorAll('.tab-content');
        tabContents.forEach(content => {
            content.classList.remove('active');
        });
        
        // Desactivar todas las pestañas
        const tabs = document.querySelectorAll('.tab');
        tabs.forEach(tab => {
            tab.classList.remove('active');
        });
        
        // Mostrar la pestaña actual y activarla
        const targetTab = document.getElementById(tabName);
        if (targetTab) {
            targetTab.classList.add('active');
        }
        if (evt.currentTarget) {
            evt.currentTarget.classList.add('active');
        }
    }

    configurarModal() {
        // Cerrar modal al hacer clic fuera de él
        const modal = document.getElementById('modalEditarUsuario');
        if (modal) {
            modal.addEventListener('click', (event) => {
                if (event.target === modal) {
                    this.cerrarModalEdicion();
                }
            });
        }

        // Configurar botón cerrar del modal
        const closeBtn = document.querySelector('#modalEditarUsuario .close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                this.cerrarModalEdicion();
            });
        }
    }

    configurarMenuBusqueda() {
        const menuBusqueda = document.querySelector('.menu-desplegable');
        const tituloBusqueda = document.querySelector('.menu-titulo');
        
        if (menuBusqueda && tituloBusqueda) {
            tituloBusqueda.addEventListener('click', function(e) {
                e.preventDefault();
                menuBusqueda.classList.toggle('abierto');
            });
        }
    }

    cerrarMenuBusqueda() {
        const menuBusqueda = document.querySelector('.menu-desplegable');
        if (menuBusqueda) menuBusqueda.classList.remove('abierto');
    }

    cerrarModalEdicion() {
        const modal = document.getElementById('modalEditarUsuario');
        if (modal) {
            modal.style.display = 'none';
        }
    }

    abrirModalEdicion(id, nombreUsuario, idRol) {
        const modal = document.getElementById('modalEditarUsuario');
        const form = document.getElementById('formEditarUsuario'); // Capturamos el form
        const editarUsuarioId = document.getElementById('editarUsuarioId');
        const editarNombreUsuario = document.getElementById('editarNombreUsuario');
        const editarRol = document.getElementById('editarRol');
        const editarContraseña = document.getElementById('editarContraseña');
        
        if (editarUsuarioId) editarUsuarioId.value = id;
        if (editarNombreUsuario) editarNombreUsuario.value = nombreUsuario || '';
        if (editarRol) editarRol.value = idRol || '';
        if (editarContraseña) editarContraseña.value = '';
        
        // CAMBIO: Actualizar dinámicamente la acción del formulario para Laravel
        // Asume que la ruta base es /usuarios/ID
        if (form) {
            form.action = '/usuarios/' + id;
        }
        
        if (modal) {
            modal.style.display = 'block';
        }
    }
}

// ==========================================
// FUNCIONES DE NOTIFICACIÓN
// ==========================================

class NotificacionesUsuarios {
    static mostrarExito(tipo = 'creacion') {
        const notificacion = document.getElementById('notificacion-exito');
        const overlay = document.getElementById('overlay-notificacion');
        const mensaje = notificacion ? notificacion.querySelector('.mensaje-exito') : null;
        const circulo = notificacion ? notificacion.querySelector('.circulo-exito') : null;
        
        if (!notificacion || !overlay || !mensaje) {
            console.warn('Elementos de notificación no encontrados');
            return;
        }
        
        // Configurar mensaje según el tipo
        if (tipo === 'creacion') {
            mensaje.textContent = 'Usuario creado con éxito';
            mensaje.className = 'mensaje-exito creacion';
        } else if (tipo === 'edicion') {
            mensaje.textContent = 'Usuario actualizado con éxito';
            mensaje.className = 'mensaje-exito edicion';
        } else {
            mensaje.textContent = 'Operación completada con éxito';
            mensaje.className = 'mensaje-exito';
        }
        
        // Mostrar notificación
        notificacion.style.display = 'block';
        overlay.style.display = 'block';
        
        if (circulo) {
            circulo.classList.remove('pulse-verde', 'pulse-rojo');
            circulo.classList.add('pulse-verde');
        }
        
        setTimeout(() => {
            notificacion.style.display = 'none';
            overlay.style.display = 'none';
            if (circulo) {
                circulo.classList.remove('pulse-verde', 'pulse-rojo');
            }
        }, 3000);
    }
    
    static mostrarEliminacion() {
        const notificacion = document.getElementById('notificacion-eliminacion');
        const overlay = document.getElementById('overlay-eliminacion');
        
        if (!notificacion || !overlay) {
            console.warn('Elementos de notificación de eliminación no encontrados');
            return;
        }
        
        notificacion.style.display = 'block';
        overlay.style.display = 'block';
        
        const circulo = notificacion.querySelector('.circulo-eliminacion');
        if (circulo) {
            circulo.classList.remove('pulse-verde', 'pulse-rojo');
            circulo.classList.add('pulse-rojo');
        }
        
        setTimeout(() => {
            notificacion.style.display = 'none';
            overlay.style.display = 'none';
            if (circulo) {
                circulo.classList.remove('pulse-verde', 'pulse-rojo');
            }
        }, 3000);
    }
}

// ==========================================
// DETECTAR ACCIONES POR URL
// ==========================================

function detectarAccionesURL() {
    const urlParams = new URLSearchParams(window.location.search);
    const accion = urlParams.get('accion');
    
    if (accion) {
        const nuevaURL = window.location.pathname;
        window.history.replaceState({}, document.title, nuevaURL);
        
        switch(accion) {
            case 'usuario_creado':
                NotificacionesUsuarios.mostrarExito('creacion');
                break;
            case 'usuario_editado':
            case 'rol_actualizado':
            case 'permisos_actualizados':
                NotificacionesUsuarios.mostrarExito('edicion');
                break;
            case 'usuario_eliminado':
                NotificacionesUsuarios.mostrarEliminacion();
                break;
        }
    }
}

// ==========================================
// CONFIGURAR FORMULARIOS PARA ANIMACIONES
// ==========================================

function configurarFormulariosAnimaciones() {
    const formNuevoUsuario = document.querySelector('#nuevo form');
    if (formNuevoUsuario) {
        const originalAction = formNuevoUsuario.getAttribute('action') || window.location.pathname;
        formNuevoUsuario.setAttribute('action', originalAction + '?accion=usuario_creado');
    }
    
    const formEditarUsuario = document.getElementById('formEditarUsuario');
    if (formEditarUsuario) {
        const originalAction = formEditarUsuario.getAttribute('action') || window.location.pathname;
        formEditarUsuario.setAttribute('action', originalAction + '?accion=usuario_editado');
    }
    
    const formsCambioRol = document.querySelectorAll('form[action*="cambiar_rol"]');
    formsCambioRol.forEach(form => {
        const originalAction = form.getAttribute('action') || window.location.pathname;
        form.setAttribute('action', originalAction + '?accion=rol_actualizado');
    });
    
    const formsPermisos = document.querySelectorAll('form[action*="actualizar_permisos"]');
    formsPermisos.forEach(form => {
        const originalAction = form.getAttribute('action') || window.location.pathname;
        form.setAttribute('action', originalAction + '?accion=permisos_actualizados');
    });
}

// ==========================================
// MEJORAR LA ELIMINACIÓN DE USUARIOS
// ==========================================

function confirmarEliminacion(usuarioId, nombreUsuario) {
    if (confirm(`¿Estás seguro de que deseas eliminar al usuario "${nombreUsuario}"? Esta acción no se puede deshacer.`)) {
        const formEliminar = document.getElementById(`formEliminar${usuarioId}`);
        if (formEliminar) {
            // ELIMINAMOS LA ANIMACIÓN PREVIA Y EL SETTIMEOUT
            // Ahora enviamos el formulario directamente
            formEliminar.submit();
            return true;
        }
    }
    return false;
}

// ==========================================
// VALIDACIONES DE FORMULARIO
// ==========================================

function configurarValidacionesFormulario() {
    const formNuevoUsuario = document.querySelector('#nuevo form');
    if (formNuevoUsuario) {
        const campos = formNuevoUsuario.querySelectorAll('input, select');
        
        campos.forEach(campo => {
            campo.addEventListener('blur', function() { validarCampo(this); });
            campo.addEventListener('focus', function() {
                this.classList.remove('input-error');
                const errorMsg = this.parentNode.querySelector('.error-message');
                if (errorMsg) errorMsg.remove();
            });
        });
        
        formNuevoUsuario.addEventListener('submit', function(e) {
            let esValido = true;
            campos.forEach(campo => {
                if (!validarCampo(campo)) esValido = false;
            });
            
            if (!esValido) {
                e.preventDefault();
                mostrarMensajeError('Por favor, corrige los errores en el formulario.');
            }
        });
    }
}

function validarCampo(campo) {
    const valor = campo.value.trim();
    const nombre = campo.name;
    
    campo.classList.remove('input-error');
    const errorMsg = campo.parentNode.querySelector('.error-message');
    if (errorMsg) errorMsg.remove();
    
    if (campo.required && !valor) {
        mostrarErrorCampo(campo, 'Este campo es obligatorio');
        return false;
    }
    
    if (nombre === 'nombre_usuario' && valor) {
        if (valor.length < 3) {
            mostrarErrorCampo(campo, 'Mínimo 3 caracteres');
            return false;
        }
        if (!/^[A-Za-z0-9_]+$/.test(valor)) {
            mostrarErrorCampo(campo, 'Solo letras, números y _');
            return false;
        }
    }
    
    if (nombre === 'contraseña' && valor) {
        if (valor.length < 6) {
            mostrarErrorCampo(campo, 'Mínimo 6 caracteres');
            return false;
        }
    }
    
    if (nombre === 'id_rol' && !valor) {
        mostrarErrorCampo(campo, 'Seleccione un rol');
        return false;
    }
    
    return true;
}

function mostrarErrorCampo(campo, mensaje) {
    campo.classList.add('input-error');
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.style.color = '#dc3545';
    errorDiv.style.fontSize = '12px';
    errorDiv.style.marginTop = '5px';
    errorDiv.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${mensaje}`;
    campo.parentNode.appendChild(errorDiv);
}

function mostrarMensajeError(mensaje) {
    alert(mensaje);
}

// ==========================================
// VALIDACIÓN DE PERMISOS (ACTUALIZADA)
// ==========================================

function configurarValidacionPermisos() {
    // 1. Interceptar envío para inyectar permisos deshabilitados/obligatorios
    const formsPermisos = document.querySelectorAll('#roles form');
    
    formsPermisos.forEach(form => {
        form.addEventListener('submit', function(e) {
            // Buscar todos los checkboxes que son obligatorios (data-obligatorio="true")
            // Estos suelen estar disabled en el HTML
            const obligatorios = this.querySelectorAll('input[data-obligatorio="true"]');
            
            obligatorios.forEach(checkbox => {
                // Si el checkbox está deshabilitado, el navegador NO envía su valor.
                // Creamos un input hidden para forzar el envío al PHP.
                if (checkbox.disabled) {
                    // Verificamos si ya existe para no duplicarlo
                    let hidden = this.querySelector(`input[type="hidden"][value="${checkbox.value}"][name="permisos[]"]`);
                    
                    if (!hidden) {
                        const hiddenInput = document.createElement('input');
                        hiddenInput.type = 'hidden';
                        hiddenInput.name = 'permisos[]';
                        hiddenInput.value = checkbox.value;
                        this.appendChild(hiddenInput);
                    }
                }
            });
        });
    });
    
    // 2. Prevenir desmarcado manual (si alguien lo habilitara por consola)
    document.addEventListener('change', function(e) {
        if (e.target.type === 'checkbox' && e.target.hasAttribute('data-obligatorio')) {
            if (!e.target.checked) {
                e.target.checked = true;
                
                const permisoItem = e.target.closest('.permiso-item');
                if (permisoItem) {
                    const mensaje = document.createElement('div');
                    mensaje.className = 'alert alert-warning';
                    mensaje.style.marginTop = '10px';
                    mensaje.style.padding = '8px';
                    mensaje.style.fontSize = '13px';
                    mensaje.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Este permiso es fundamental y no se puede desactivar.';
                    permisoItem.appendChild(mensaje);
                    setTimeout(() => mensaje.remove(), 3000);
                }
            }
        }
    });
}

// ==========================================
// ANIMACIONES PARA FILAS DE LA TABLA
// ==========================================

function configurarAnimacionesTabla() {
    const observer = new MutationObserver(function(mutations) {
        mutations.forEach(function(mutation) {
            if (mutation.type === 'childList') {
                mutation.addedNodes.forEach(function(node) {
                    if (node.nodeType === 1 && node.matches && node.matches('tr[data-id]')) {
                        node.style.opacity = '0';
                        node.style.transform = 'translateY(-20px)';
                        
                        setTimeout(() => {
                            node.style.transition = 'all 0.5s ease';
                            node.style.opacity = '1';
                            node.style.transform = 'translateY(0)';
                        }, 50);
                    }
                });
            }
        });
    });
    
    const tablaDatos = document.querySelector('#tabla tbody');
    if (tablaDatos) {
        observer.observe(tablaDatos, { childList: true });
    }
}

// ==========================================
// FUNCIONES GLOBALES PARA COMPATIBILIDAD
// ==========================================

function openTab(evt, tabName) {
    if (window.gestionUsuariosInstance) {
        window.gestionUsuariosInstance.openTab(evt, tabName);
    }
}

function abrirModalEdicion(id, nombreUsuario, idRol) {
    if (window.gestionUsuariosInstance) {
        window.gestionUsuariosInstance.abrirModalEdicion(id, nombreUsuario, idRol);
    }
}

function cerrarModalEdicion() {
    if (window.gestionUsuariosInstance) {
        window.gestionUsuariosInstance.cerrarModalEdicion();
    }
}

// ==========================================
// INICIALIZACIÓN PRINCIPAL
// ==========================================

document.addEventListener('DOMContentLoaded', function() {
    window.gestionUsuariosInstance = new GestionUsuarios();
    configurarValidacionesFormulario();
    configurarFormulariosAnimaciones();
    configurarAnimacionesTabla();
    configurarValidacionPermisos(); 
    detectarAccionesURL();
    console.log('Gestión de usuarios inicializada');
});

// ==========================================
// EVENTOS GLOBALES
// ==========================================

document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        cerrarModalEdicion();
    }
});

window.addEventListener('beforeunload', function() {
    if (document.body.classList.contains('loggedin')) {
        localStorage.setItem('ultimaActividadGestion', Date.now().toString());
    }
});

if ('ontouchstart' in window) {
    document.body.classList.add('touch-device');
    const tabs = document.querySelectorAll('.tab');
    tabs.forEach(tab => {
        tab.style.padding = '18px 25px';
    });
}