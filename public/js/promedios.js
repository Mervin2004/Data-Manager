// promedios.js - Funcionalidades específicas para la página de promedios (Versión Laravel)

// ==========================================
// 1. GESTIÓN DE SESIÓN (Estándar Laravel)
// ==========================================
class TemporizadorSesionPromedios {
    constructor() {
        // SINGLETON: Evitar múltiples instancias
        if (window.temporizadorPromedios) return window.temporizadorPromedios;
        window.temporizadorPromedios = this;

        this.tiempoInactivo = 0;
        this.tiempoMaximoInactivo = 5 * 60 * 1000; // 5 minutos total
        this.tiempoAlerta = 4 * 60 * 1000; 
        this.alertaMostrada = false;
        this.tiempoRestante = 1 * 60; 
        this.ultimoPing = Date.now();
        this.intervaloPing = 25 * 1000;
        
        this.iniciarTemporizador();
        this.iniciarPingServidor();
        this.verificarSesionAlCargar();
        this.configurarEventos();
    }
    
    configurarEventos() {
        // Detectar actividad
        const eventos = ['mousedown', 'click', 'keydown', 'scroll', 'touchstart'];
        eventos.forEach(evt => {
            document.addEventListener(evt, () => this.reiniciarTemporizador(), { passive: true });
        });
        
        // CORRECCIÓN: Usar pagehide para evitar errores de 'unload'
        window.addEventListener('pagehide', () => {
            if (window.temporizadorPromedios) window.temporizadorPromedios.destruir();
        });

        // Sincronizar entre pestañas
        window.addEventListener('storage', (e) => {
            if (e.key === 'ultimaActividad' && e.newValue) this.reiniciarTemporizador();
        });
    }
    
    iniciarTemporizador() {
        this.intervalId = setInterval(() => this.verificarSesion(), 1000);
    }

    iniciarPingServidor() {
        this.pingIntervalId = setInterval(() => {
            if (this.usuarioEstaAutenticado()) this.actualizarActividadServidor();
        }, this.intervaloPing);
    }
    
    async actualizarActividadServidor() {
        try {
            // CORRECCIÓN: Ruta de Laravel
            await fetch('/check-session?' + new URLSearchParams({ activity: '1', _: Date.now() }));
            this.ultimoPing = Date.now();
        } catch (e) {}
    }
    
    reiniciarTemporizador() {
        this.tiempoInactivo = 0;
        this.alertaMostrada = false;
        this.quitarAlerta();
        localStorage.setItem('ultimaActividad', Date.now().toString());
        
        // Solo hacer ping si ha pasado tiempo
        if (Date.now() - this.ultimoPing > 5000) {
            this.actualizarActividadServidor();
        }
    }
    
    usuarioEstaAutenticado() {
        return document.body.classList.contains('loggedin') && 
               !window.location.pathname.includes('login') && 
               !window.location.pathname.includes('sesion-expirada');
    }
    
    verificarSesion() {
        if (!this.usuarioEstaAutenticado()) return;
        
        this.tiempoInactivo += 1000;
        
        if (this.tiempoInactivo >= this.tiempoMaximoInactivo) {
            this.cerrarSesion();
        } else if (this.tiempoInactivo >= this.tiempoAlerta && !this.alertaMostrada) {
            this.mostrarAlerta();
            this.alertaMostrada = true;
            this.tiempoRestante = 60;
        } else if (this.alertaMostrada) {
            this.actualizarTiempoRestante();
        }
    }

    verificarSesionAlCargar() {
        if (!this.usuarioEstaAutenticado()) return;
        const last = localStorage.getItem('ultimaActividad');
        if (last && (Date.now() - parseInt(last) > this.tiempoMaximoInactivo)) {
            this.cerrarSesion();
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
        if(el) el.textContent = `0:${this.tiempoRestante.toString().padStart(2,'0')}`;
        if(this.tiempoRestante <= 0) this.cerrarSesion();
    }
    
    quitarAlerta() {
        document.getElementById('alerta-inactividad')?.remove();
        document.getElementById('overlay-inactividad')?.remove();
    }
    
    cerrarSesion() {
        this.quitarAlerta();
        localStorage.removeItem('ultimaActividad');
        window.location.href = '/sesion-expirada';
    }
    
    destruir() {
        if(this.intervalId) clearInterval(this.intervalId);
        if(this.pingIntervalId) clearInterval(this.pingIntervalId);
        window.temporizadorPromedios = null;
    }
}

// ==========================================
// 2. LÓGICA DE PROMEDIOS
// ==========================================

// Variables globales
let graficoPromedios;
// CORRECCIÓN: Usar variable global definida en Blade o default
const URLbase = (typeof BACKEND_URL !== 'undefined' ? BACKEND_URL : "/api/");

document.addEventListener('DOMContentLoaded', function() {
    // Iniciar temporizador
    if (document.body.classList.contains('loggedin')) new TemporizadorSesionPromedios();
    
    // Configurar UI
    configurarMenuLateral();
    configurarMenuFiltros();
    
    // Cargar datos iniciales
    cargarPromedios();
    
    // Exportar PDF
    document.getElementById('btnExportarPromedio')?.addEventListener('click', exportarAPDF);
});

// Configuración del Menú Lateral
function configurarMenuLateral() {
    const btnMenu = document.getElementById('btn-menu');
    const menuLateral = document.getElementById('menu-lateral');
    const contenidoPrincipal = document.getElementById('contenido-principal');
    
    if (btnMenu && menuLateral) {
        // Asegurar estado cerrado inicial si aplica
        // menuLateral.classList.add('cerrado');
        // contenidoPrincipal.classList.add('menu-cerrado');

        btnMenu.addEventListener('click', function() {
            menuLateral.classList.toggle('cerrado');
            contenidoPrincipal.classList.toggle('menu-cerrado');
            
            const icono = btnMenu.querySelector('i');
            if (menuLateral.classList.contains('cerrado')) {
                icono.className = 'fas fa-bars';
                cerrarMenuFiltros();
            } else {
                icono.className = 'fas fa-times';
            }
        });
    }
    
    // Cerrar menú en móviles al hacer clic
    if (window.innerWidth <= 768) {
        const enlaces = document.querySelectorAll('#menu-lateral a:not(.menu-titulo)');
        enlaces.forEach(link => {
            link.addEventListener('click', () => {
                menuLateral.classList.add('cerrado');
                contenidoPrincipal.classList.add('menu-cerrado');
            });
        });
    }
}

// Configuración del Menú de Filtros
function configurarMenuFiltros() {
    const menuFiltros = document.querySelector('.menu-desplegable');
    const tituloFiltros = document.querySelector('.menu-titulo');
    
    if (menuFiltros && tituloFiltros) {
        tituloFiltros.addEventListener('click', function(e) {
            e.preventDefault();
            menuFiltros.classList.toggle('abierto');
        });
        
        configurarFiltrosDinamicos();
    }
}

function cerrarMenuFiltros() {
    const menuFiltros = document.querySelector('.menu-desplegable');
    if (menuFiltros) menuFiltros.classList.remove('abierto');
}

// Lógica de Filtros Dinámicos
function configurarFiltrosDinamicos() {
    const opcionesFiltro = document.querySelectorAll('.opcion-busqueda');
    const filtrosActivos = document.getElementById('filtros-activos');
    
    // Templates HTML para los filtros
    const templates = {
        general: `
            <div class="busqueda activa" data-tipo="general">
                <div class="filtro-info"><i class="fas fa-chart-bar"></i><span>Vista general</span></div>
                <button class="boton btn-cerrar-busqueda"><i class="fas fa-times"></i></button>
            </div>`,
        anio: `
            <div class="busqueda activa" data-tipo="anio">
                <div class="filtro-info"><i class="fas fa-calendar-alt"></i><span>Filtrar por año:</span></div>
                <select name="filtro_anio" id="filtro_anio">
                    <option value="1ro">1er Año</option><option value="2do">2do Año</option>
                    <option value="3ro">3er Año</option><option value="4to">4to Año</option>
                    <option value="5to">5to Año</option><option value="6to">6to Año</option>
                </select>
                <button id="btnAplicarAnio" class="boton"><i class="fas fa-check"></i> Aplicar</button>
                <button class="boton btn-cerrar-busqueda"><i class="fas fa-times"></i></button>
            </div>`,
        seccion: `
            <div class="busqueda activa" data-tipo="seccion">
                <div class="filtro-info"><i class="fas fa-graduation-cap"></i><span>Filtrar por sección:</span></div>
                <select name="filtro_seccion" id="filtro_seccion">
                    <optgroup label="Primer Año"><option value="1ro A">1ro A</option><option value="1ro B">1ro B</option><option value="1ro C">1ro C</option></optgroup>
                    <optgroup label="Segundo Año"><option value="2do A">2do A</option><option value="2do B">2do B</option><option value="2do C">2do C</option></optgroup>
                    <optgroup label="Tercer Año"><option value="3ro A">3ro A</option><option value="3ro B">3ro B</option><option value="3ro C">3ro C</option></optgroup>
                    <optgroup label="Cuarto Año"><option value="4to A">4to A</option><option value="4to B">4to B</option><option value="4to C">4to C</option></optgroup>
                    <optgroup label="Quinto Año"><option value="5to A">5to A</option><option value="5to B">5to B</option><option value="5to C">5to C</option></optgroup>
                    <optgroup label="Sexto Año"><option value="6to A">6to A</option><option value="6to B">6to B</option><option value="6to C">6to C</option></optgroup>
                </select>
                <button id="btnAplicarSeccion" class="boton"><i class="fas fa-check"></i> Aplicar</button>
                <button class="boton btn-cerrar-busqueda"><i class="fas fa-times"></i></button>
            </div>`,
        genero: `
            <div class="busqueda activa" data-tipo="genero">
                <div class="filtro-info"><i class="fas fa-venus-mars"></i><span>Filtrar por género:</span></div>
                <select name="filtro_genero" id="filtro_genero">
                    <option value="Todos">Todos</option><option value="Masculino">Masculino</option><option value="Femenino">Femenino</option>
                </select>
                <button id="btnAplicarGenero" class="boton"><i class="fas fa-check"></i> Aplicar</button>
                <button class="boton btn-cerrar-busqueda"><i class="fas fa-times"></i></button>
            </div>`
    };

    // Eventos Click en opciones del menú
    opcionesFiltro.forEach(opcion => {
        opcion.addEventListener('click', function(e) {
            e.preventDefault();
            const tipo = this.getAttribute('data-tipo');
            cerrarMenuFiltros();
            mostrarFiltro(tipo);
        });
    });

    function mostrarFiltro(tipo) {
        if (templates[tipo]) {
            filtrosActivos.innerHTML = templates[tipo];
            
            // Asignar eventos a los botones generados
            setTimeout(() => {
                document.querySelector('.btn-cerrar-busqueda')?.addEventListener('click', () => {
                    filtrosActivos.innerHTML = '';
                    cargarPromedios(); // Volver al general al cerrar
                });

                if(tipo === 'anio') {
                    document.getElementById('btnAplicarAnio')?.addEventListener('click', () => {
                        const anio = document.getElementById('filtro_anio').value;
                        cargarPromedios('anio', anio);
                    });
                } else if(tipo === 'seccion') {
                    document.getElementById('btnAplicarSeccion')?.addEventListener('click', () => {
                        const seccion = document.getElementById('filtro_seccion').value;
                        cargarPromedios('seccion', seccion);
                    });
                } else if(tipo === 'genero') {
                    document.getElementById('btnAplicarGenero')?.addEventListener('click', () => {
                        const genero = document.getElementById('filtro_genero').value;
                        cargarPromedios('genero', genero);
                    });
                } else if(tipo === 'general') {
                    cargarPromedios();
                }
            }, 100);
        }
    }
}

// Función Principal: Cargar Promedios desde Laravel
function cargarPromedios(tipoFiltro = 'general', valorFiltro = '') {
    
    // --- INICIO DEL CAMBIO: Actualizar enlace del reporte firmado ---
    const btnFirmado = document.getElementById('btnExportarFirmado');
    if (btnFirmado) {
        // 1. Obtenemos la URL base limpia (quitamos parámetros viejos si existen)
        // Esto evita que se acumulen cadenas como ?tipo=anio?tipo=seccion...
        const urlBase = btnFirmado.getAttribute('href').split('?')[0];
        
        // 2. Construimos la nueva URL con los parámetros que entenderá el Controlador PHP
        // encodeURIComponent es vital para manejar espacios en "1ro A" o caracteres especiales
        btnFirmado.href = `${urlBase}?tipo=${tipoFiltro}&valor=${encodeURIComponent(valorFiltro)}`;
    }
    // --- FIN DEL CAMBIO ---

    let endpoint = '';
    
    // Mapeo a rutas de Laravel (definidas en api.php)
    switch(tipoFiltro) {
        case 'general':
            endpoint = 'promedio/general';
            break;
        case 'anio':
            endpoint = `promedio/anio/${valorFiltro}`;
            break;
        case 'seccion':
            endpoint = `promedio/seccion/${encodeURIComponent(valorFiltro)}`; // Encode para espacios (1ro A)
            break;
        case 'genero':
            endpoint = valorFiltro === 'Todos' ? 'promedio/genero' : `promedio/genero/${valorFiltro}`;
            break;
    }
    
    // Mostrar indicador de carga
    document.getElementById('cuerpoTablaPromedios').innerHTML = '<tr><td colspan="3" style="text-align:center;">Cargando datos...</td></tr>';
    
    // Petición Fetch
    fetch(`${URLbase}${endpoint}`)
        .then(response => {
            if (!response.ok) throw new Error('Error en la respuesta del servidor');
            return response.json();
        })
        .then(data => {
            mostrarResultados(data, tipoFiltro, valorFiltro);
        })
        .catch(error => {
            console.error('Error:', error);
            document.getElementById('cuerpoTablaPromedios').innerHTML = '<tr><td colspan="3" style="text-align:center;color:red;">Error al cargar los datos</td></tr>';
        });
}

function mostrarResultados(data, tipoFiltro, valorFiltro) {
    const tbody = document.getElementById('cuerpoTablaPromedios');
    tbody.innerHTML = '';
    
    let etiquetas = [];
    let valores = [];
    let cantidades = [];
    
    // Caso especial: Lista de géneros (Array)
    if (tipoFiltro === 'genero' && Array.isArray(data)) {
        data.forEach(item => {
            agregarFila(tbody, item.genero, item.promedio, item.cantidad_alumnos);
            
            etiquetas.push(item.genero);
            valores.push(parseFloat(item.promedio));
            cantidades.push(item.cantidad_alumnos);
        });
    } else {
        // Caso normal: Objeto único
        let promedio = 0;
        let cantidad = 0;
        let etiqueta = '';
        
        if (tipoFiltro === 'general') {
            promedio = data.promedio_general;
            cantidad = data.cantidad_alumnos;
            etiqueta = 'General';
        } else if (tipoFiltro === 'anio') {
            promedio = data.promedio_anio;
            cantidad = data.cantidad_alumnos;
            etiqueta = `Año ${valorFiltro}`;
        } else if (tipoFiltro === 'seccion') {
            promedio = data.promedio_seccion;
            cantidad = data.cantidad_alumnos;
            etiqueta = `Sección ${valorFiltro}`;
        } else if (tipoFiltro === 'genero') {
            promedio = data.promedio_genero;
            cantidad = data.cantidad_alumnos;
            etiqueta = `Género ${valorFiltro}`;
        }
        
        agregarFila(tbody, etiqueta, promedio, cantidad);
        
        etiquetas.push(etiqueta);
        valores.push(parseFloat(promedio));
        cantidades.push(cantidad);
    }
    
    // Actualizar contador total
    const totalAlumnos = cantidades.reduce((sum, cant) => sum + parseInt(cant), 0);
    document.getElementById('contador-resultados').textContent = 
        `${totalAlumnos} ${totalAlumnos === 1 ? 'estudiante' : 'estudiantes'} analizados`;
    
    // Actualizar Gráfico
    actualizarGrafico(etiquetas, valores);
}

function agregarFila(tbody, label, promedioVal, cantidad) {
    const promedio = parseFloat(promedioVal) || 0;
    const tr = document.createElement('tr');
    tr.innerHTML = `
        <td>${label}</td>
        <td class="${getClasePromedio(promedio)}">${promedio.toFixed(2)}</td>
        <td>${cantidad}</td>
    `;
    tbody.appendChild(tr);
}

function getClasePromedio(promedio) {
    const num = parseFloat(promedio) || 0;
    if (num >= 18) return 'promedio-excelente';
    if (num >= 15) return 'promedio-bueno';
    if (num >= 10) return 'promedio-regular';
    return 'promedio-bajo';
}

function actualizarGrafico(etiquetas, valores) {
    const ctx = document.getElementById('graficoPromedios').getContext('2d');
    
    // Destruir gráfico anterior si existe para evitar superposiciones
    if (graficoPromedios) {
        graficoPromedios.destroy();
    }

    // --- CONFIGURACIÓN DE COLORES ---
    const colorMasculino = { bg: 'rgba(54, 162, 235, 0.5)', border: 'rgba(54, 162, 235, 1)' }; // Azul
    const colorFemenino = { bg: 'rgba(255, 99, 132, 0.5)', border: 'rgba(255, 99, 132, 1)' }; // Rosa/Rojo
    
    // Colores rotativos para cuando no es filtro de género (ej: por grados)
    const coloresDefault = [
        { bg: 'rgba(75, 192, 192, 0.5)', border: 'rgba(75, 192, 192, 1)' }, // Verde
        { bg: 'rgba(255, 159, 64, 0.5)', border: 'rgba(255, 159, 64, 1)' },   // Naranja
        { bg: 'rgba(153, 102, 255, 0.5)', border: 'rgba(153, 102, 255, 1)' }, // Morado
        { bg: 'rgba(201, 203, 207, 0.5)', border: 'rgba(201, 203, 207, 1)' }  // Gris
    ];

    // Asignar colores dinámicamente revisando el texto de la etiqueta
    const backgroundColors = etiquetas.map((label, index) => {
        if (label.includes('Masculino')) return colorMasculino.bg;
        if (label.includes('Femenino')) return colorFemenino.bg;
        // Si no es género, usa uno de la lista default
        return coloresDefault[index % coloresDefault.length].bg;
    });

    const borderColors = etiquetas.map((label, index) => {
        if (label.includes('Masculino')) return colorMasculino.border;
        if (label.includes('Femenino')) return colorFemenino.border;
        return coloresDefault[index % coloresDefault.length].border;
    });
    
    // Crear el gráfico
    graficoPromedios = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: etiquetas,
            datasets: [{
                label: 'Promedio Académico',
                data: valores,
                backgroundColor: backgroundColors,
                borderColor: borderColors,
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            plugins: {
                title: { display: true, text: 'Promedios Académicos', font: { size: 16 } },
                legend: { display: false }
            },
            scales: {
                y: { beginAtZero: true, max: 20, title: { display: true, text: 'Promedio' } }
            }
        }
    });
}

// Función para exportar a PDF
async function exportarAPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    // Encabezado
    try {
        // CORRECCIÓN: Ruta de imagen absoluta para Laravel
        const logoPath = '/css/feyalegria.png';
        const logoData = await getBase64ImageFromURL(logoPath);
        doc.addImage(logoData, 'PNG', 10, 5, 20, 20);
        doc.setFontSize(14);
        doc.setTextColor(40);
        doc.setFont('helvetica', 'bold');
        doc.text('E.T. FE Y ALEGRÍA LCDO."CÉSAR DAVID RINCÓN"', 35, 15);
        doc.setFontSize(12);
        doc.setFont('helvetica', 'normal');
        doc.text('AÑO ESCOLAR 2025-2026', 35, 22);
    } catch (error) {
        console.warn("No se pudo cargar logo PDF");
        doc.setFontSize(14);
        doc.text('E.T. FE Y ALEGRÍA LCDO. "CÉSAR DAVID RINCÓN"', 10, 15);
    }
    
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text("Reporte de Promedios Académicos", 14, 40);
    doc.setFontSize(10);
    doc.text(`Generado: ${new Date().toLocaleDateString()}`, 14, 48);
    
    // Generar tabla desde HTML
    doc.autoTable({ 
        html: '#tablaPromedios',
        startY: 60,
        theme: 'striped',
        styles: { halign: 'center' },
        headStyles: { fillColor: [220, 53, 69] }
    });
    
    // Agregar gráfico si existe
    const canvas = document.getElementById('graficoPromedios');
    if (canvas) {
        const imagen = canvas.toDataURL('image/png');
        const finalY = doc.lastAutoTable.finalY || 60;
        
        // Verificar si cabe en la página
        if (finalY + 90 < doc.internal.pageSize.height) {
            doc.addImage(imagen, 'PNG', 15, finalY + 10, 180, 80);
        } else {
            doc.addPage();
            doc.addImage(imagen, 'PNG', 15, 20, 180, 80);
        }
    }
    
    doc.save('Reporte_Promedios.pdf');
}

function getBase64ImageFromURL(url) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'Anonymous';
        img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;
            canvas.getContext('2d').drawImage(img, 0, 0);
            resolve(canvas.toDataURL('image/png'));
        };
        img.onerror = reject;
        img.src = url;
    });
}