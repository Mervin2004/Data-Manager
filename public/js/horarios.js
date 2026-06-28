// horarios.js - Versión Definitiva para Laravel
// Gestión de Horarios Académicos

// ==========================================
// 1. GESTIÓN DE SESIÓN (Estándar Laravel)
// ==========================================
class TemporizadorSesion {
    constructor() {
        this.tiempoInactivo = 0;
        this.tiempoMaximoInactivo = 5 * 60 * 1000; // 5 minutos
        this.tiempoAlerta = 4 * 60 * 1000;         // 4 minutos
        this.alertaMostrada = false;
        this.tiempoRestante = 60; 
        this.ultimoPing = Date.now();
        this.intervaloPing = 25000;
        
        if (window.temporizadorSesion) return window.temporizadorSesion;
        window.temporizadorSesion = this;
        
        this.iniciarTemporizador();
        this.configurarEventos();
    }
    
    configurarEventos() {
        // Detectar actividad
        ['mousedown', 'click', 'keydown', 'scroll', 'touchstart'].forEach(evt => {
            document.addEventListener(evt, () => this.reiniciarTemporizador(), { passive: true });
        });
        
        // CORRECCIÓN: Usar pagehide para evitar error de violación de permisos "unload"
        window.addEventListener('pagehide', () => {
            if (window.temporizadorSesion) window.temporizadorSesion.destruir();
        });
    }
    
    iniciarTemporizador() {
        this.intervalId = setInterval(() => this.verificarSesion(), 1000);
        setInterval(() => this.actualizarActividadServidor(), this.intervaloPing);
    }
    
    async actualizarActividadServidor() {
        try {
            // CORRECCIÓN: Ruta de Laravel para mantener sesión viva
            await fetch('/check-session?' + new URLSearchParams({ activity: '1', _: Date.now() }));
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
            <button id="btn-continuar-sesion" class="btn-continuar"><span>Continuar</span></button>
        `;
        document.body.appendChild(alerta);
        
        const overlay = document.createElement('div');
        overlay.id = 'overlay-inactividad';
        document.body.appendChild(overlay);
        
        document.getElementById('btn-continuar-sesion').onclick = () => this.reiniciarTemporizador();
    }
    
    actualizarTiempoRestante() {
        this.tiempoRestante--;
        const el = document.getElementById('tiempo-restante');
        if(el) {
            el.textContent = `0:${this.tiempoRestante.toString().padStart(2,'0')}`;
            if(this.tiempoRestante <= 10) el.style.color = '#ff0000';
        }
        if(this.tiempoRestante <= 0) this.cerrarSesion();
    }
    
    quitarAlerta() {
        document.getElementById('alerta-inactividad')?.remove();
        document.getElementById('overlay-inactividad')?.remove();
    }
    
    cerrarSesion() {
        this.quitarAlerta();
        localStorage.removeItem('ultimaActividad');
        // CORRECCIÓN: Ruta de Laravel para sesión expirada
        window.location.href = '/sesion-expirada';
    }
    
    destruir() {
        if(this.intervalId) clearInterval(this.intervalId);
        window.temporizadorSesion = null;
    }
}

// ==========================================
// 2. GESTOR DE HORARIOS (Lógica Principal)
// ==========================================

class GestorHorarios {
    constructor() {
        // CORRECCIÓN: Usar BACKEND_URL definido en el Blade. 
        // Si BACKEND_URL termina en '/', se concatena directamente.
        const apiBase = (typeof BACKEND_URL !== 'undefined' ? BACKEND_URL : "/api/");
        // Eliminar barra final si existe para evitar dobles barras y luego agregar endpoint
        const cleanBase = apiBase.replace(/\/$/, "");
        
        this.baseURL = cleanBase + '/horarios';
        this.baseDocentesURL = cleanBase + '/docentes';
        this.baseAulasURL = cleanBase + '/aulas';
        
        this.filtroDia = 'TODOS';
        this.filtroGrado = 'TODOS';
        this.filtroAula = 'TODAS';
        this.filtroProfesor = 'TODOS'; 
        
        this.horarios = [];
        this.listaDocentes = []; 
        this.bloquesHorarios = this.generarBloquesHorarios();
        this.idAEliminar = null;
        
        this.init();
    }
    
    async init() {
        await this.cargarDatosIniciales();
        this.configurarEventos();
        this.cargarHorarios();
    }

    generarBloquesHorarios() {
        return [
            { inicio: '07:00', fin: '07:40', label: '07:00 - 07:40' },
            { inicio: '07:40', fin: '08:20', label: '07:40 - 08:20' },
            { inicio: '08:40', fin: '09:20', label: '08:40 - 09:20' },
            { inicio: '09:20', fin: '10:00', label: '09:20 - 10:00' },
            { inicio: '10:00', fin: '10:40', label: '10:00 - 10:40' },
            { inicio: '10:40', fin: '11:20', label: '10:40 - 11:20' },
            { inicio: '11:20', fin: '12:00', label: '11:20 - 12:00' },
            { inicio: '12:00', fin: '12:40', label: '12:00 - 12:40' },
            { inicio: '13:00', fin: '13:40', label: '13:00 - 13:40' },
            { inicio: '13:40', fin: '14:20', label: '13:40 - 14:20' },
            { inicio: '14:20', fin: '15:00', label: '14:20 - 15:00' },
            { inicio: '15:00', fin: '15:40', label: '15:00 - 15:40' }
        ];
    }
    
    async cargarDatosIniciales() {
        try {
            // A. Grados (Lista Estática)
            const grados = ["1ro A", "1ro B", "1ro C", "2do A", "2do B", "2do C", "3ro A", "3ro B", "3ro C", "4to A", "4to B", "4to C", "5to A", "5to B", "5to C", "6to A", "6to B", "6to C"];
            this.llenarSelect('#filtroGrado', grados, 'TODOS', 'Todos los grados');
            this.llenarSelect('#grado', grados);
            
            // B. Aulas (Desde API o Estáticas)
            try {
                const aulasRes = await fetch(this.baseAulasURL);
                if (aulasRes.ok) {
                    const aulas = await aulasRes.json();
                    // Extraer solo nombres si viene objeto
                    const nombresAulas = Array.isArray(aulas) ? aulas.map(a => a.nombre || a) : aulas;
                    this.llenarSelect('#filtroAula', nombresAulas, 'TODAS', 'Todas las aulas');
                    this.llenarSelect('#aula', nombresAulas);
                } else { throw new Error('API Aulas no disponible'); }
            } catch(e) { 
                // Fallback estático
                const aulasStatic = ["Aula 1", "Aula 2", "Aula 3", "Laboratorio", "Cancha", "Taller", "Telemática"];
                this.llenarSelect('#filtroAula', aulasStatic, 'TODAS', 'Todas las aulas');
                this.llenarSelect('#aula', aulasStatic);
            }
            
            // C. Docentes (Desde API Docentes)
            const docentesRes = await fetch(this.baseDocentesURL);
            if (docentesRes.ok) {
                this.listaDocentes = await docentesRes.json();
                
                // Formatear nombres: "Apellidos Nombres"
                const nombresDocentes = this.listaDocentes.map(d => `${d.apellidos} ${d.nombres}`).sort();
                
                this.llenarSelect('#filtroProfesor', nombresDocentes, 'TODOS', 'Todos los profesores');

                // Llenar select del formulario modal
                const selectProf = document.getElementById('profesor');
                if (selectProf) {
                    selectProf.innerHTML = '<option value="">Seleccione primero un profesor...</option>';
                    nombresDocentes.forEach(nombre => {
                        const opt = document.createElement('option');
                        opt.value = nombre;
                        opt.textContent = nombre;
                        selectProf.appendChild(opt);
                    });
                }
            }
        } catch (error) {
            console.error('Error cargando datos iniciales:', error);
        }
    }

    async cargarHorarios() {
        try {
            const tbody = document.getElementById('cuerpoHorarios');
            if(tbody) tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding:20px;"><i class="fas fa-spinner fa-spin"></i> Cargando...</td></tr>';

            const response = await fetch(this.baseURL);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            
            this.horarios = await response.json();
            this.mostrarHorariosFiltrados();
        } catch (error) {
            console.error('Error cargando horarios:', error);
            const tbody = document.getElementById('cuerpoHorarios');
            if(tbody) tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:red; padding:20px;">Error al cargar horarios: ${error.message}</td></tr>`;
        }
    }

    configurarEventos() {
        // Filtros de Días (Botones)
        document.querySelectorAll('.btn-dia').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.btn-dia').forEach(b => b.classList.remove('activo'));
                btn.classList.add('activo');
                this.filtroDia = btn.dataset.dia;
                this.mostrarHorariosFiltrados();
            });
        });
        
        // Filtros Selects (Grado, Aula, Profesor)
        ['filtroGrado', 'filtroAula', 'filtroProfesor'].forEach(id => {
            document.getElementById(id)?.addEventListener('change', (e) => {
                // Actualiza la propiedad correspondiente (ej: this.filtroGrado)
                this[id.replace('filtro', 'filtro')] = e.target.value; 
                this.mostrarHorariosFiltrados();
            });
        });
        
        // Botones de Herramientas
        document.getElementById('btnAgregarHorario')?.addEventListener('click', () => this.abrirModalAgregar());
        document.getElementById('btnRefrescar')?.addEventListener('click', () => this.cargarHorarios());
        document.getElementById('btnImprimir')?.addEventListener('click', () => window.print());
        document.getElementById('btnVistaCompleta')?.addEventListener('click', () => this.alternarVistaCompleta());
        
        // Formulario Modal
        document.getElementById('profesor')?.addEventListener('change', (e) => this.actualizarMateriasPorDocente(e.target.value));
        document.getElementById('frmHorario')?.addEventListener('submit', (e) => { e.preventDefault(); this.guardarHorario(); });
        document.getElementById('btnVerificarDisponibilidad')?.addEventListener('click', () => this.verificarDisponibilidad());
        document.getElementById('hora_inicio')?.addEventListener('change', () => this.autoCompletarHoraFin());
 
        // --- OPTIMIZACIÓN: Verificación Automática ---
        
        // Creamos la función con retraso de 500ms
        const verificarAuto = this.debounce(() => this.verificarDisponibilidad(), 500);

        // Inputs que disparan la verificación al cambiar
        const inputsClave = ['dia_semana', 'hora_inicio', 'hora_fin', 'profesor', 'aula', 'grado'];
        
        inputsClave.forEach(id => {
            const el = document.getElementById(id);
            if(el) {
                el.addEventListener('change', () => {
                    // Si cambia la hora inicio, autocompletamos fin primero
                    if(id === 'hora_inicio') this.autoCompletarHoraFin();
                    // Luego verificamos
                    verificarAuto();
                });
                // Para inputs de texto/select, también escuchamos input/keyup por si acaso
                el.addEventListener('input', verificarAuto);
            }
        });

        // El botón manual se mantiene como respaldo, pero ya no es estrictamente necesario
        document.getElementById('btnVerificarDisponibilidad')?.addEventListener('click', (e) => {
            e.preventDefault(); // Prevenir submit si está dentro del form
            this.verificarDisponibilidad();
        });
        
        // Cierre de Modals - ACTUALIZADO
        const closeModals = () => {
            document.querySelectorAll('.modal').forEach(m => m.style.display = 'none');
            this.limpiarFormulario(); // <--- ESTA ES LA LÍNEA QUE LIMPIA TODO AL CERRAR
        };
        
        document.querySelectorAll('.close, #btnCancelarHorario, #btnCerrarDetalles, #btnCancelarEliminar').forEach(el => {
            el.addEventListener('click', closeModals);
        });
        
        window.onclick = (e) => { 
            if(e.target.classList.contains('modal')) closeModals(); 
        };

        // Botón Eliminar en Confirmación
        document.getElementById('btnConfirmarEliminar')?.addEventListener('click', () => {
            if (this.idAEliminar) {
                this.eliminarHorario(this.idAEliminar);
                closeModals(); // Al cerrar aquí, también se limpia
            }
        });

        this.configurarMenuLateral();
    }

    // --- RENDERIZADO DE LA TABLA ---
    
    mostrarHorariosFiltrados() {
        const tbody = document.getElementById('cuerpoHorarios');
        if (!tbody) return;
        
        this.actualizarTituloReporte();
        tbody.innerHTML = '';
        
        // 1. Filtrado en memoria
        let horariosFiltrados = this.horarios;

        if (this.filtroDia !== 'TODOS') horariosFiltrados = horariosFiltrados.filter(h => h.dia_semana === this.filtroDia);
        if (this.filtroGrado !== 'TODOS') horariosFiltrados = horariosFiltrados.filter(h => h.grado === this.filtroGrado);
        if (this.filtroProfesor !== 'TODOS') horariosFiltrados = horariosFiltrados.filter(h => h.profesor === this.filtroProfesor);
        if (this.filtroAula !== 'TODAS') horariosFiltrados = horariosFiltrados.filter(h => h.aula === this.filtroAula);
        
        // 2. Agrupación para detectar choques y clases largas
        const mapaClases = {};
        
        horariosFiltrados.forEach(clase => {
            const bloquesCubiertos = this.calcularBloquesMultiples(clase.hora_inicio, clase.hora_fin);
            if (bloquesCubiertos.length === 0) return;

            let segmentos = [];
            let segmentoActual = [bloquesCubiertos[0]];

            for (let i = 1; i < bloquesCubiertos.length; i++) {
                if (bloquesCubiertos[i-1].fin !== bloquesCubiertos[i].inicio) {
                    segmentos.push(segmentoActual);
                    segmentoActual = [];
                }
                segmentoActual.push(bloquesCubiertos[i]);
            }
            segmentos.push(segmentoActual);

            segmentos.forEach(segmento => {
                const bloqueInicio = segmento[0];
                // Clave única: DIA_HORAINICIO
                const clave = `${clase.dia_semana}_${bloqueInicio.inicio}`;
                if (!mapaClases[clave]) mapaClases[clave] = [];
                
                // Guardamos la clase y cuántas filas ocupa (rowSpan)
                mapaClases[clave].push({ ...clase, rowSpan: segmento.length });
            });
        });

        const celdasOcupadas = {};
        
        // 3. Generar filas por cada bloque horario
        this.bloquesHorarios.forEach((bloque, indexBloque) => {
            const tr = document.createElement('tr');
            
            // Columna Hora
            const tdHora = document.createElement('td');
            tdHora.className = 'hora-columna';
            tdHora.textContent = bloque.label;
            tr.appendChild(tdHora);
            
            // Columnas Días
            const dias = ['LUNES', 'MARTES', 'MIÉRCOLES', 'JUEVES', 'VIERNES'];
            dias.forEach(dia => {
                const claveOcupada = `${dia}-${indexBloque}`;
                
                // Si esta celda ya está ocupada por un rowSpan anterior, saltarla
                if (celdasOcupadas[claveOcupada]) return;
                
                const td = document.createElement('td');
                td.className = 'dia-columna';
                
                const claveClase = `${dia}_${bloque.inicio}`;
                const listaCompleta = mapaClases[claveClase];
                
                if (listaCompleta && listaCompleta.length > 0) {
                    
                    // --- NUEVO: ORDENAR POR GRADO (1ro, 2do...) ---
                    listaCompleta.sort((a, b) => {
                        // Extraemos el número del grado (ej: "1ro A" -> 1)
                        const gradoA = parseInt(a.grado) || 0;
                        const gradoB = parseInt(b.grado) || 0;
                        
                        // Si los números son distintos, ordenar por número (1, 2, 3...)
                        if (gradoA !== gradoB) return gradoA - gradoB;
                        
                        // Si son el mismo año (ej: ambos 1ro), ordenar por letra (A, B, C)
                        return a.grado.localeCompare(b.grado);
                    });
                    // ---------------------------------------------

                    // Calcular rowSpan máximo de este grupo para estirar la celda
                    const maxRowSpan = Math.max(...listaCompleta.map(c => c.rowSpan));
                    
                    if (maxRowSpan > 1) {
                        td.rowSpan = maxRowSpan;
                        // Marcar celdas futuras como ocupadas
                        for (let i = 1; i < maxRowSpan; i++) {
                            celdasOcupadas[`${dia}-${indexBloque + i}`] = true;
                        }
                    }

                    // Contenedor para múltiples clases en la misma hora
                    const contenedor = document.createElement('div');
                    contenedor.className = 'contenedor-multi-clase';

                    listaCompleta.forEach(clase => {
                        const elementoClase = this.crearElementoClase(clase);
                        elementoClase.style.height = 'auto';
                        elementoClase.style.minHeight = '50px';
                        elementoClase.style.marginBottom = '5px';
                        // Borde lateral rojo si hay más de una clase (conflicto visual o apilamiento)
                        if (listaCompleta.length > 1) elementoClase.style.borderLeft = '4px solid #dc3545';
                        contenedor.appendChild(elementoClase);
                    });
                    
                    td.appendChild(contenedor);
                } else {
                    const divVacio = document.createElement('div');
                    divVacio.className = 'celda-vacia';
                    td.appendChild(divVacio);
                }
                tr.appendChild(td);
            });
            tbody.appendChild(tr);
            
            // Insertar filas de RECESO visuales
            if (bloque.fin === '08:20') this.insertarFilaReceso(tbody, '08:20 - 08:40');
            if (bloque.fin === '12:40') this.insertarFilaReceso(tbody, '12:40 - 13:00');
        });
        
        this.actualizarContador(horariosFiltrados.length);
    }
    
    insertarFilaReceso(tbody, horarioTexto) {
        const tr = document.createElement('tr');
        tr.className = 'receso-fila';
        tr.innerHTML = `<td colspan="6">R E C E S O (${horarioTexto})</td>`;
        tbody.appendChild(tr);
    }
    
    crearElementoClase(clase) {
        const div = document.createElement('div');
        div.className = 'celda-horario';
        if (clase.rowSpan > 1) div.classList.add('clase-larga');
        
        // Estilos según aula
        let badgeClass = '';
        if (clase.aula && clase.aula.includes('Telemática')) badgeClass = 'badge-telematica';
        else if (clase.aula && clase.aula.includes('Taller')) badgeClass = 'badge-taller';
        
        div.innerHTML = `
            <div class="info-materia">${clase.materia}</div>
            <div class="info-detalle">${clase.profesor}</div>
            <div class="info-detalle">${clase.grado}</div>
            <div class="badge-aula ${badgeClass}">${clase.aula}</div>
        `;
        
        div.addEventListener('click', (e) => { 
            e.stopPropagation(); 
            this.mostrarDetalles(clase.id_horario); 
        });
        return div;
    }

    alternarVistaCompleta() {
        document.body.classList.toggle('modo-vista-completa');
    }

    calcularBloquesMultiples(inicio, fin) {
        if (!inicio || !fin) return [];
        const inicioClase = this.convertirHoraAMinutos(inicio);
        const finClase = this.convertirHoraAMinutos(fin);

        return this.bloquesHorarios.filter(bloque => {
            const inicioBloque = this.convertirHoraAMinutos(bloque.inicio);
            const finBloque = this.convertirHoraAMinutos(bloque.fin);
            // La clase debe cubrir sustancialmente el bloque
            return inicioBloque >= inicioClase && finBloque <= finClase;
        });
    }

    // --- OPERACIONES CRUD ---

    async verificarDisponibilidad() {
        const form = document.getElementById('frmHorario');
        const formData = new FormData(form);
        const datos = Object.fromEntries(formData);
        
        // Validación visual rápida
        if (!datos.dia_semana || !datos.hora_inicio || !datos.hora_fin || !datos.profesor || !datos.grado || !datos.aula) {
            const divMsg = document.getElementById('mensajeDisponibilidad');
            if(divMsg) divMsg.style.display = 'none';
            return;
        }
        
        // Mensaje de carga profesional
        this.mostrarMensajeDisponibilidad('<i class="fas fa-sync-alt fa-spin"></i> Validando disponibilidad de recursos...', 'warning');
        
        try {
            const response = await fetch(this.baseURL + '/disponibilidad', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(datos)
            });
            const res = await response.json();
            
            if(res.disponible) {
                this.mostrarMensajeDisponibilidad(`
                    <div style="display:flex; align-items:center;">
                        <i class="fas fa-check-circle" style="font-size: 1.5em; margin-right: 10px;"></i>
                        <div>
                            <strong>Horario Disponible</strong><br>
                            <small>No existen conflictos para los recursos seleccionados.</small>
                        </div>
                    </div>
                `, 'success');
            } else {
                // Construcción de reporte de conflictos profesional
                let html = `
                    <div style="border-bottom: 1px solid #f5c6cb; padding-bottom: 5px; margin-bottom: 5px;">
                        <strong><i class="fas fa-exclamation-triangle"></i> Conflictos Detectados:</strong>
                    </div>
                    <div style="max-height: 150px; overflow-y: auto;">
                `;
                
                if (res.conflictos && res.conflictos.length > 0) {
                    res.conflictos.forEach(c => {
                        html += `
                            <div style="background: rgba(255,255,255,0.6); border-left: 3px solid #dc3545; padding: 8px; margin-bottom: 6px; border-radius: 0 4px 4px 0;">
                                <div style="color: #721c24; font-size: 0.95em; margin-bottom: 4px;">
                                    ${c.motivo_html}
                                </div>
                                <div style="font-size: 0.85em; color: #555; display:flex; justify-content: space-between;">
                                    <span><i class="fas fa-book"></i> ${c.materia}</span>
                                    <span><i class="far fa-clock"></i> ${c.horario}</span>
                                </div>
                            </div>
                        `;
                    });
                }
                html += '</div>';
                
                this.mostrarMensajeDisponibilidad(html, 'error');
            }
            
        } catch(e) { 
            console.error(e);
            this.mostrarMensajeDisponibilidad('<i class="fas fa-wifi"></i> Error de conexión al validar disponibilidad.', 'error'); 
        }
    }

    async guardarHorario() {
        const form = document.getElementById('frmHorario');
        const formData = new FormData(form);
        const id = formData.get('id_horario');
        const datos = Object.fromEntries(formData);
        
        const esEdicion = id && id > 0;
        const method = esEdicion ? 'PUT' : 'POST';
        const url = esEdicion ? `${this.baseURL}/${id}` : this.baseURL;
        
        // Feedback visual en el botón
        const btnGuardar = document.getElementById('btnGuardarHorario');
        const textoOriginal = btnGuardar.value;
        btnGuardar.value = "Guardando...";
        btnGuardar.disabled = true;

        try {
            const response = await fetch(url, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(datos)
            });
            
            const res = await response.json();
            
            if(res.error || !response.ok) {
                alert(res.error || 'Error al guardar');
            } else {
                
                if (esEdicion) {
                    
                    const index = this.horarios.findIndex(h => h.id_horario == id);
                    if (index !== -1) {
                        
                        this.horarios[index] = { ...this.horarios[index], ...res.data };
                    }
                } else {
                   
                    if (res.data) {
                        this.horarios.push(res.data);
                    } else {
                        // Fallback por si el servidor no devuelve data 
                        await this.cargarHorarios(); 
                        return;
                    }
                }

                this.mostrarHorariosFiltrados();
                
                document.getElementById('modalHorario').style.display = 'none';
                this.mostrarNotificacionExito(esEdicion);
            }
        } catch(e) { 
            console.error(e);
            alert('Error de conexión'); 
        } finally {
            btnGuardar.value = textoOriginal;
            btnGuardar.disabled = false;
        }
    }

    limpiarFormulario() {
        const form = document.getElementById('frmHorario');
        if (form) form.reset();
        
        // Ocultar y limpiar el mensaje de conflictos/disponibilidad
        const divMsg = document.getElementById('mensajeDisponibilidad');
        if (divMsg) {
            divMsg.style.display = 'none';
            divMsg.innerHTML = '';
            divMsg.className = ''; 
        }
        
        // Resetear ID
        document.getElementById('id_horario').value = -1;
        
        // Deshabilitar materia hasta que elijan profesor
        const selectMateria = document.getElementById('materia');
        if (selectMateria) {
            selectMateria.disabled = true;
            selectMateria.innerHTML = '<option value="">Seleccione un profesor primero</option>';
        }
    }

    // Funciones de UI Modales
    abrirModalAgregar() {
        this.limpiarFormulario();
        document.getElementById('frmHorario').reset();
        document.getElementById('id_horario').value = -1;
        document.getElementById('titulo-modal').textContent = 'Agregar Nueva Clase';
        document.getElementById('btnGuardarHorario').value = 'Agregar';
        document.getElementById('materia').disabled = true;
        document.getElementById('materia').innerHTML = '<option value="">Seleccione un profesor primero</option>';
        document.getElementById('modalHorario').style.display = 'block';
    }
    
    abrirModalEditar(id) {
        // Buscamos el horario en memoria (asegúrate que id sea del mismo tipo, usamos ==)
        const h = this.horarios.find(x => x.id_horario == id);
        
        if(!h) {
            console.error("Horario no encontrado en memoria:", id);
            return;
        }
        this.limpiarFormulario();
        
        const form = document.getElementById('frmHorario');
        form.reset();
        
        // Asignar valores simples
        document.getElementById('id_horario').value = h.id_horario;
        document.getElementById('grado').value = h.grado;
        document.getElementById('aula').value = h.aula;
        document.getElementById('dia_semana').value = h.dia_semana;
        document.getElementById('hora_inicio').value = h.hora_inicio;
        document.getElementById('hora_fin').value = h.hora_fin;
        
        // Asignar profesor
        document.getElementById('profesor').value = h.profesor;
        
        // CRÍTICO: Cargar materias del profesor y seleccionar la correcta
        // Ya no usamos setTimeout, lo hacemos directo pasando el segundo parámetro
        this.actualizarMateriasPorDocente(h.profesor, h.materia);
        
        // UI
        document.getElementById('titulo-modal').textContent = 'Editar Clase';
        document.getElementById('btnGuardarHorario').value = 'Actualizar';
        document.getElementById('modalHorario').style.display = 'block';
    }
    
    async mostrarDetalles(id) {
        // Buscamos en el array local (velocidad < 1ms)
        const h = this.horarios.find(x => x.id_horario == id);
        
        if(!h) {
            console.error("Horario no encontrado en memoria local");
            return;
        }
        
        const content = document.getElementById('contenidoDetalles');
        content.innerHTML = `
            <div style="padding:10px;">
                <p><strong><i class="fas fa-book"></i> Materia:</strong> ${h.materia}</p>
                <p><strong><i class="fas fa-chalkboard-teacher"></i> Profesor:</strong> ${h.profesor}</p>
                <p><strong><i class="fas fa-graduation-cap"></i> Grado:</strong> ${h.grado}</p>
                <p><strong><i class="fas fa-clock"></i> Horario:</strong> ${h.hora_inicio} - ${h.hora_fin}</p>
                <p><strong><i class="fas fa-door-open"></i> Aula:</strong> ${h.aula}</p>
                <p><strong><i class="fas fa-calendar-day"></i> Día:</strong> ${h.dia_semana}</p>
            </div>
        `;
        
        // Configuramos botones
        const btnEdit = document.getElementById('btnEditarDesdeDetalles');
        const btnDel = document.getElementById('btnEliminarDesdeDetalles');
        
        // Clonamos para limpiar eventos viejos (truco rápido)
        const newBtnEdit = btnEdit.cloneNode(true);
        const newBtnDel = btnDel.cloneNode(true);
        btnEdit.parentNode.replaceChild(newBtnEdit, btnEdit);
        btnDel.parentNode.replaceChild(newBtnDel, btnDel);

        newBtnEdit.addEventListener('click', () => {
            document.getElementById('modalDetalles').style.display = 'none';
            this.abrirModalEditar(id);
        });
        
        newBtnDel.addEventListener('click', () => {
            this.idAEliminar = id;
            document.getElementById('modalDetalles').style.display = 'none';
            document.getElementById('modalConfirmacion').style.display = 'block';
        });
        
        document.getElementById('modalDetalles').style.display = 'block';
    }

    async eliminarHorario(id) {
        // Feedback inmediato: ocultar modal de confirmación
        document.getElementById('modalConfirmacion').style.display = 'none';
        
        try {
            const res = await fetch(`${this.baseURL}/${id}`, { method: 'DELETE' });
            if(res.ok) {
                // OPTIMIZACIÓN: Eliminar de memoria local
                this.horarios = this.horarios.filter(h => h.id_horario != id);
                
                // Repintar tabla
                this.mostrarHorariosFiltrados();
                this.mostrarNotificacionEliminacion();
            } else {
                alert('Error al eliminar');
            }
        } catch(e) { alert('Error de red'); }
    }

    // --- UTILIDADES ---

    actualizarMateriasPorDocente(nombreProfesor, materiaSeleccionada = null) {
        const select = document.getElementById('materia');
        select.innerHTML = '<option value="">Seleccione materia...</option>';
        
        // Buscamos el docente en la lista cargada
        const docente = this.listaDocentes.find(d => `${d.apellidos} ${d.nombres}` === nombreProfesor);
        
        if(docente && docente.materias) {
            docente.materias.split(',').forEach(m => {
                const opt = document.createElement('option');
                const valorMateria = m.trim();
                opt.value = valorMateria;
                opt.textContent = valorMateria;
                
                // Si pasamos una materia para seleccionar, la marcamos
                if (materiaSeleccionada && valorMateria === materiaSeleccionada) {
                    opt.selected = true;
                }
                
                select.appendChild(opt);
            });
            select.disabled = false; // Habilitamos el select
        } else {
            select.disabled = true; // Si no hay docente o materias, se deshabilita
        }
    }

    autoCompletarHoraFin() {
        const inicio = document.getElementById('hora_inicio').value;
        const map = {
            '07:00': '07:40', '07:40': '08:20', '08:40': '09:20', '09:20': '10:00',
            '10:00': '10:40', '10:40': '11:20', '11:20': '12:00', '12:00': '12:40',
            '13:00': '13:40', '13:40': '14:20', '14:20': '15:00', '15:00': '15:40'
        };
        if(map[inicio]) document.getElementById('hora_fin').value = map[inicio];
    }

    llenarSelect(selector, opciones, valDef, txtDef) {
        const sel = document.querySelector(selector);
        if(!sel) return;
        sel.innerHTML = valDef ? `<option value="${valDef}">${txtDef}</option>` : '';
        opciones.forEach(o => {
            // Maneja array de strings o array de objetos {nombre: ...}
            const val = typeof o === 'string' ? o : o.nombre;
            const txt = typeof o === 'string' ? o : o.nombre;
            const opt = document.createElement('option');
            opt.value = val;
            opt.textContent = txt;
            sel.appendChild(opt);
        });
    }

    configurarMenuLateral() {
        const btnMenu = document.getElementById('btn-menu');
        const menuLateral = document.getElementById('menu-lateral');
        const contenidoPrincipal = document.getElementById('contenido-principal');
        const menuBusqueda = document.querySelector('.menu-desplegable');
        const tituloBusqueda = document.querySelector('.menu-titulo');

        if (btnMenu && menuLateral) {
            btnMenu.addEventListener('click', () => {
                menuLateral.classList.toggle('cerrado');
                contenidoPrincipal.classList.toggle('menu-cerrado');
                const icono = btnMenu.querySelector('i');
                icono.className = menuLateral.classList.contains('cerrado') ? 'fas fa-bars' : 'fas fa-times';
            });
        }
        
        if (tituloBusqueda) {
            tituloBusqueda.addEventListener('click', (e) => {
                e.preventDefault();
                menuBusqueda.classList.toggle('abierto');
            });
        }
    }

    actualizarTituloReporte() {
        const div = document.getElementById('titulo-reporte');
        if (!div) return;
        
        // 1. Detectar qué filtros están activos
        const hayGrado = this.filtroGrado !== 'TODOS';
        const hayProfesor = this.filtroProfesor !== 'TODOS';
        const hayAula = this.filtroAula !== 'TODAS';
        const hayDia = this.filtroDia !== 'TODOS';

        // 2. Caso Base: Si no hay ningún filtro, mostrar título general
        if (!hayGrado && !hayProfesor && !hayAula && !hayDia) {
            div.innerHTML = `<i class="fas fa-school"></i> TODOS LOS HORARIOS`;
            div.style.display = 'block';
            return;
        }

        // 3. Construir la frase combinada
        let frase = "HORARIO";
        let detalles = [];

        // Agregamos partes a la frase según lo que esté activo
        
        // Parte del Día
        if (hayDia) {
            detalles.push(`DEL <span style="color:#dc3545">${this.filtroDia}</span>`);
        }

        // Parte del Grado
        if (hayGrado) {
            detalles.push(`DE LA SECCIÓN <span style="color:#d63384">${this.filtroGrado}</span>`);
        }

        // Parte del Profesor
        if (hayProfesor) {
            // Si ya pusimos el grado, usamos "CON EL", si no, usamos "DEL"
            const conector = detalles.length > 0 ? "CON EL DOCENTE" : "DEL DOCENTE";
            detalles.push(`${conector} <span style="color:#0d6efd">${this.filtroProfesor}</span>`);
        }

        // Parte del Aula
        if (hayAula) {
            detalles.push(`EN EL AULA <span style="color:#198754">${this.filtroAula}</span>`);
        }

        // Unimos las partes con espacios
        div.innerHTML = `<i class="fas fa-list-alt"></i> ${frase} ${detalles.join(' ')}`;
        div.style.display = 'block';
    }

    convertirHoraAMinutos(hora) {
        const [h, m] = hora.split(':').map(Number);
        return h * 60 + m;
    }

    actualizarContador(n) {
        // Implementar si existe un elemento contador en el DOM
    }
    
    mostrarMensajeDisponibilidad(msg, type) {
        const div = document.getElementById('mensajeDisponibilidad');
        if(div) {
            // Usamos innerHTML para permitir listas y negritas
            div.innerHTML = msg; 
            div.style.display = 'block';
            
            // Estilos según el tipo
            if (type === 'success') {
                div.style.backgroundColor = '#d4edda';
                div.style.color = '#155724';
                div.style.border = '1px solid #c3e6cb';
            } else if (type === 'warning') {
                div.style.backgroundColor = '#fff3cd';
                div.style.color = '#856404';
                div.style.border = '1px solid #ffeeba';
            } else { // error
                div.style.backgroundColor = '#f8d7da';
                div.style.color = '#721c24';
                div.style.border = '1px solid #f5c6cb';
            }
        }
    }
    
    mostrarNotificacionExito(esEdicion) {
        this.mostrarNotificacion(esEdicion ? 'Actualizado correctamente' : 'Agregado correctamente', 'success');
    }
    
    mostrarNotificacionEliminacion() {
        this.mostrarNotificacion('Eliminado correctamente', 'success');
    }
    
    mostrarNotificacion(msg, type) {
        const notif = document.getElementById(type === 'success' ? 'notificacion-exito' : 'notificacion-eliminacion');
        const overlay = document.getElementById('overlay-notificacion');
        
        if(notif) {
            const msgEl = notif.querySelector('.mensaje-exito');
            if(msgEl) msgEl.textContent = msg;
            
            notif.style.display = 'block';
            if(overlay) overlay.style.display = 'block';
            
            setTimeout(() => { 
                notif.style.display = 'none'; 
                if(overlay) overlay.style.display = 'none';
            }, 2000);
        } else {
            alert(msg);
        }
    }

    // Evita múltiples llamadas al servidor mientras el usuario escribe/selecciona
    debounce(func, wait) {
        let timeout;
        return function(...args) {
            const context = this;
            clearTimeout(timeout);
            timeout = setTimeout(() => func.apply(context, args), wait);
        };
    }
}

// ==========================================
// 3. INICIALIZACIÓN GLOBAL
// ==========================================
document.addEventListener('DOMContentLoaded', function() {
    // Iniciar temporizador si hay sesión
    if (document.body.classList.contains('loggedin')) new TemporizadorSesion();
    
    // Iniciar gestor de horarios solo si estamos en esa vista
    // Detectamos si existe el contenedor principal de horarios
    if (document.getElementById('tablaHorarios')) {
        window.gestorHorarios = new GestorHorarios();
    }
});