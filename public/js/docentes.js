// ==========================================
// 1. TEMPORIZADOR DE SESIÓN 
// ==========================================
class TemporizadorSesion {
    constructor() {
        this.tiempoInactivo = 0;
        this.tiempoMaximoInactivo = 5 * 60 * 1000;
        this.tiempoAlerta = 4 * 60 * 1000;
        this.alertaMostrada = false;
        this.tiempoRestante = 60;
        
        if (window.temporizadorSesion) return window.temporizadorSesion;
        window.temporizadorSesion = this;
        
        this.iniciarTemporizador();
        this.verificarSesionAlCargar();
        this.configurarEventos();
    }
    
    configurarEventos() {
        ['mousedown','keydown','scroll','touchstart'].forEach(evt => {
            document.addEventListener(evt, () => this.reiniciarTemporizador(), {passive: true});
        });
        
        window.addEventListener('pagehide', () => {
            if (window.temporizadorSesion) window.temporizadorSesion.destruir();
        });
    }
    
    iniciarTemporizador() {
        this.intervalId = setInterval(() => this.verificarSesion(), 1000);
        setInterval(() => this.actualizarActividadServidor(), 30000);
    }
    
    // CORREGIDO: Usar ruta Laravel
    async actualizarActividadServidor() {
        try {
            await fetch('/check-session?' + new URLSearchParams({
                activity: '1', _: Date.now()
            }));
        } catch (e) {}
    }
    
    reiniciarTemporizador() {
        this.tiempoInactivo = 0;
        this.alertaMostrada = false;
        this.quitarAlerta();
        localStorage.setItem('ultimaActividad', Date.now().toString());
        this.actualizarActividadServidor();
    }
    
    verificarSesion() {
        this.tiempoInactivo += 1000;
        if (this.tiempoInactivo >= this.tiempoMaximoInactivo) {
            this.cerrarSesion();
        } else if (this.tiempoInactivo >= this.tiempoAlerta && !this.alertaMostrada) {
            this.mostrarAlerta();
            this.alertaMostrada = true;
        } else if (this.alertaMostrada) {
            this.actualizarTiempoRestante();
        }
    }
    
    mostrarAlerta() {
        if (document.getElementById('alerta-inactividad')) return;
        this.tiempoRestante = 60;
        const alerta = document.createElement('div');
        alerta.id = 'alerta-inactividad';
        alerta.innerHTML = `
            <div class="alerta-icono">⏰</div>
            <strong class="alerta-titulo">SESIÓN POR EXPIRAR</strong>
            <div class="alerta-mensaje">Tu sesión se cerrará en <strong class="alerta-tiempo" id="tiempo-restante">1:00</strong></div>
            <button id="btn-continuar" class="btn-continuar"><span>Continuar</span></button>
        `;
        document.body.appendChild(alerta);
        
        const overlay = document.createElement('div');
        overlay.id = 'overlay-inactividad';
        document.body.appendChild(overlay);
        
        document.getElementById('btn-continuar').onclick = () => this.reiniciarTemporizador();
    }
    
    actualizarTiempoRestante() {
        this.tiempoRestante--;
        const el = document.getElementById('tiempo-restante');
        if(el) el.textContent = `0:${this.tiempoRestante.toString().padStart(2,'0')}`;
        if(this.tiempoRestante <= 0) this.cerrarSesion();
    }
    
    quitarAlerta() {
        document.getElementById('alerta-inactividad')?.remove();
        document.getElementById('overlay-inactividad')?.remove();
    }
    
    cerrarSesion() {
        this.quitarAlerta();
        window.location.href = '/sesion-expirada';
    }
    
    verificarSesionAlCargar() {
        const last = localStorage.getItem('ultimaActividad');
        if (last && (Date.now() - parseInt(last) > this.tiempoMaximoInactivo)) {
            this.cerrarSesion();
        }
    }
    
    destruir() {
        if (this.intervalId) clearInterval(this.intervalId);
        window.temporizadorSesion = null;
    }
}

// ==========================================
// 2. GESTIÓN DE DOCENTES
// ==========================================

// Usamos la variable global definida en el Blade
const URL_API = (typeof BACKEND_URL !== 'undefined' ? BACKEND_URL : "/api/") + "docentes";
const URL_FOTOS = "/fotos/"; // Ajustar según donde guardes las fotos en public

document.addEventListener('DOMContentLoaded', () => {
    new TemporizadorSesion();
    cargarDocentes();
    configurarEventosUI();
});

function configurarEventosUI() {
    const btnMenu = document.getElementById('btn-menu');
    const menu = document.getElementById('menu-lateral');
    const content = document.getElementById('contenido-principal');
    
    if(btnMenu) {
        btnMenu.addEventListener('click', () => {
            menu.classList.toggle('cerrado');
            content.classList.toggle('menu-cerrado');
            const icon = btnMenu.querySelector('i');
            icon.className = menu.classList.contains('cerrado') ? 'fas fa-bars' : 'fas fa-times';
        });
    }

    const modal = document.getElementById('modalDocente');
    const btnAgregar = document.getElementById('btnAgregarDocente');
    const btnRefrescar = document.getElementById('btnRefrescar');
    const btnCancelar = document.getElementById('btnCancelar');
    const spanClose = modal.querySelector('.close');

    if(btnAgregar) btnAgregar.onclick = () => abrirModal();
    if(btnRefrescar) btnRefrescar.onclick = () => cargarDocentes();
    if(btnCancelar) btnCancelar.onclick = () => modal.style.display = 'none';
    if(spanClose) spanClose.onclick = () => modal.style.display = 'none';
    window.onclick = (e) => { if(e.target == modal) modal.style.display = 'none'; };

    document.getElementById('foto').addEventListener('change', function(e) {
        if(this.files && this.files[0]) {
            const reader = new FileReader();
            reader.onload = (e) => document.getElementById('previewFoto').src = e.target.result;
            reader.readAsDataURL(this.files[0]);
        }
    });

    document.getElementById('frmDocente').addEventListener('submit', guardarDocente);
}

async function cargarDocentes() {
    const tbody = document.getElementById('cuerpoDocentes');
    tbody.innerHTML = '<tr><td colspan="5" style="text-align:center">Cargando...</td></tr>';

    try {
        const res = await fetch(URL_API);
        const datos = await res.json();
        
        tbody.innerHTML = '';
        
        if(!datos || datos.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align:center">No hay docentes registrados</td></tr>';
            actualizarContador(0);
            return;
        }

        actualizarContador(datos.length);

        datos.forEach(d => {
            const materias = d.materias ? d.materias.split(',').map(m => `<span class="badge-materia">${m.trim()}</span>`).join('') : '-';
            
            const tr = document.createElement('tr');
            tr.className = 'fila-nueva';
            tr.setAttribute('data-id', d.id_docente);
            tr.innerHTML = `
                <td><img src="${URL_FOTOS + (d.foto || 'default_docente.png')}" class="fotico" onerror="this.src='${URL_FOTOS}default_docente.png'"></td>
                <td>${d.cedula}</td>
                <td><strong>${d.apellidos}</strong>, ${d.nombres}</td>
                <td>${materias}</td>
                <td>
                    <button class="btnAccion btnEditar" onclick="editarDocente(${d.id_docente})"><i class="fas fa-pencil-alt"></i> Editar</button>
                    <button class="btnAccion btnBorrar" onclick="eliminarDocente(${d.id_docente})"><i class="fas fa-trash"></i> Borrar</button>
                </td>
            `;
            tbody.appendChild(tr);
        });

        setTimeout(() => {
            document.querySelectorAll('.fila-nueva').forEach(fila => {
                fila.style.opacity = '1';
                fila.style.transform = 'translateY(0)';
            });
        }, 50);

    } catch (error) {
        console.error(error);
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center; color:red">Error de conexión</td></tr>';
    }
}

function actualizarContador(n) {
    document.getElementById('contador-docentes').textContent = `${n} Docentes`;
}

function abrirModal(id = -1) {
    const form = document.getElementById('frmDocente');
    const titulo = document.getElementById('tituloModal');
    
    if(id === -1) {
        form.reset();
        document.getElementById('id_docente').value = -1;
        document.getElementById('previewFoto').src = URL_FOTOS + 'default_docente.png';
        titulo.textContent = 'Nuevo Docente';
    }
    document.getElementById('modalDocente').style.display = 'block';
}

// Necesitamos hacer las funciones globales para que funcionen con onclick en el HTML
window.editarDocente = async function(id) {
    try {
        const res = await fetch(`${URL_API}/${id}`);
        const d = await res.json();
        
        document.getElementById('id_docente').value = d.id_docente;
        document.getElementById('cedula').value = d.cedula;
        document.getElementById('nombres').value = d.nombres;
        document.getElementById('apellidos').value = d.apellidos;
        document.getElementById('materias').value = d.materias;
        document.getElementById('previewFoto').src = URL_FOTOS + (d.foto || 'default_docente.png');
        
        document.getElementById('tituloModal').textContent = 'Editar Docente';
        document.getElementById('modalDocente').style.display = 'block';
    } catch (e) {
        alert('Error al cargar datos');
    }
};

async function guardarDocente(e) {
    e.preventDefault();
    const form = document.getElementById('frmDocente');
    const formData = new FormData(form);
    const id = formData.get('id_docente');
    
    // Para Laravel API Resources, generalmente es POST para crear y PUT para editar
    // Pero si usas FormData, PUT puede ser complicado. 
    // Usaremos POST a la ruta específica o añadiremos _method
    
    let url = URL_API;
    if(id > 0) {
        url = `${URL_API}/${id}`; // Asumiendo ruta update
        formData.append('_method', 'PUT'); // Truco para Laravel
    }

    try {
        const res = await fetch(url, {
            method: 'POST',
            body: formData
        });
        
        // Manejar respuesta
        const text = await res.text();
        let data;
        try { data = JSON.parse(text); } catch { throw new Error(text); }

        if(!res.ok || data.error) {
            alert(data.error || 'Error al guardar');
        } else {
            document.getElementById('modalDocente').style.display = 'none';
            cargarDocentes();
            mostrarNotificacion('exito', id > 0 ? 'Docente actualizado' : 'Docente agregado');
        }
    } catch (e) {
        console.error(e);
        alert('Error al guardar: ' + e.message);
    }
}

window.eliminarDocente = async function(id) {
    if(!confirm('¿Está seguro de eliminar este docente?')) return;

    const fila = document.querySelector(`tr[data-id="${id}"]`);
    if(fila) {
        fila.style.transition = 'all 0.5s';
        fila.style.opacity = '0';
        fila.style.transform = 'translateX(-100%)';
    }

    try {
        const res = await fetch(`${URL_API}/${id}`, { method: 'DELETE' });
        if(res.ok) {
            setTimeout(() => {
                cargarDocentes();
                mostrarNotificacion('eliminacion', 'Docente eliminado');
            }, 500);
        } else {
            alert('Error al eliminar');
            cargarDocentes();
        }
    } catch (e) {
        alert('Error al eliminar');
        cargarDocentes();
    }
};

function mostrarNotificacion(tipo, mensaje) {
    const idNotif = tipo === 'exito' ? 'notificacion-exito' : 'notificacion-eliminacion';
    const idOverlay = 'overlay-notificacion'; // Reutilizamos overlay
    const claseMsg = tipo === 'exito' ? '.mensaje-exito' : '.mensaje-eliminacion';
    
    const notif = document.getElementById(idNotif);
    const overlay = document.getElementById(idOverlay);
    
    if(notif) {
        if(notif.querySelector(claseMsg)) 
            notif.querySelector(claseMsg).textContent = mensaje;
            
        notif.style.display = 'block';
        if(overlay) overlay.style.display = 'block';
        
        setTimeout(() => {
            notif.style.display = 'none';
            if(overlay) overlay.style.display = 'none';
        }, 2000);
    }
}