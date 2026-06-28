<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use TCPDF; 
use App\Models\Alumno;
use App\Models\Bitacora;
use Illuminate\Support\Facades\Auth;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class ReporteFirmadoController extends Controller
{
    public function generarReporteAlumnos()
    {
       
        date_default_timezone_set('America/Caracas');

        
        $pdf = new TCPDF(PDF_PAGE_ORIENTATION, PDF_UNIT, PDF_PAGE_FORMAT, true, 'UTF-8', false);
        
        
        $pdf->SetCreator('Sistema DataManager');
        $pdf->SetAuthor(Auth::user()->nombre_usuario);
        $pdf->SetTitle('Reporte Oficial de Alumnos');

       
        $certificado = 'file://' . storage_path('app/certificados/certificate.crt');
        $llavePrivada = 'file://' . storage_path('app/certificados/private.key');
        
       
        $rutaRealCert = storage_path('app/certificados/certificate.crt');

        if (file_exists($rutaRealCert)) {
            $info = array(
                'Name' => 'Dirección Fe y Alegría',
                'Location' => 'Maracaibo, Venezuela',
                'Reason' => 'Certificación de Integridad de Datos',
                'ContactInfo' => 'admin@feyalegria.edu.ve',
            );
            $pdf->setSignature($certificado, $llavePrivada, '', '', 2, $info);
        }

      
        $pdf->SetMargins(15, 15, 15);
        $pdf->AddPage();
        
        // Logo y Título
        $html = '
        <table border="0" cellpadding="5">
            <tr>
                <td width="15%"><img src="'.public_path('css/feyalegria.jpg').'" width="100"></td>
                <td width="85%">
                    <h2 style="color:#003366;">E. T. Fe y Alegría "Lcdo. César David Rincón"</h2>
                    <p>Reporte Oficial de Matrícula - Firmado Digitalmente</p>
                </td>
            </tr>
        </table>
        <hr><br>';

        $html .= '<table border="1" cellpadding="4" cellspacing="0">
            <thead>
                <tr style="background-color:#dc3545; color:white; font-weight:bold; text-align:center;">
                    <th width="15%">Cédula</th>
                    <th width="40%">Apellidos y Nombres</th>
                    <th width="15%">Grado</th>
                    <th width="15%">Promedio</th>
                    <th width="15%">Etnia</th>
                </tr>
            </thead>
            <tbody>';

        $alumnos = Alumno::orderBy('grado')->orderBy('apellidos')->get();

        foreach ($alumnos as $alumno) {
            $html .= '<tr>
                <td width="15%" align="center">'.$alumno->cedula_alumno.'</td>
                <td width="40%" align="left">'.$alumno->apellidos . ', ' . $alumno->nombres.'</td>
                <td width="15%" align="center">'.$alumno->grado.'</td>
                <td width="15%" align="center">'.number_format($alumno->promedio, 2).'</td>
                <td width="15%" align="center">'.$alumno->etnia.'</td>
            </tr>';
        }
        $html .= '</tbody></table>';
        
       
        $fechaVenezuela = Carbon::now('America/Caracas')->format('d/m/Y h:i:s A');

        $html .= '<br><br>
        <div style="border: 1px solid #ccc; background-color: #f9f9f9; padding: 10px; font-size: 9px; color: #555;">
            <strong>DOCUMENTO FIRMADO DIGITALMENTE</strong><br>
            Firma válida generada por el servidor seguro.<br>
            Generado por: '.Auth::user()->nombre_usuario.'<br>
            Fecha de Emisión: '.$fechaVenezuela.' (Hora Venezuela)
        </div>';

        $pdf->writeHTML($html, true, false, true, false, '');

        Bitacora::registrar('Generar Reporte (Firmado)', 'Alumnos', 'Se generó un reporte oficial PDF con firma digital.');

        $pdf->Output('Reporte_Alumnos_Firmado.pdf', 'D');
    }

    public function generarReporteAlumnosRepresentantes()
    {
        date_default_timezone_set('America/Caracas');
        
        $pdf = new TCPDF('L', 'mm', 'A4', true, 'UTF-8', false); 
        $pdf->SetCreator('Sistema DataManager');
        $pdf->SetAuthor(Auth::user()->nombre_usuario);
        $pdf->SetTitle('Listado de Alumnos y Representantes');
        
        $certificado = 'file://' . storage_path('app/certificados/certificate.crt');
        $llavePrivada = 'file://' . storage_path('app/certificados/private.key');
        $rutaRealCert = storage_path('app/certificados/certificate.crt');

        if (file_exists($rutaRealCert)) {
            $info = array(
                'Name' => 'Dirección Fe y Alegría',
                'Location' => 'Maracaibo, Venezuela',
                'Reason' => 'Certificación de Vinculación Familiar',
                'ContactInfo' => 'admin@feyalegria.edu.ve',
            );
            $pdf->setSignature($certificado, $llavePrivada, '', '', 2, $info);
        }

        $pdf->SetMargins(10, 10, 10);
        $pdf->AddPage();

        $html = '
        <table border="0" cellpadding="5">
            <tr>
                <td width="10%"><img src="'.public_path('css/feyalegria.jpg').'" width="100"></td>
                <td width="90%">
                    <h2 style="color:#003366; margin:0;">E. T. Fe y Alegría "Lcdo. César David Rincón"</h2>
                    <p style="margin:0;">Reporte de Vinculación Alumno-Representante (Firmado)</p>
                </td>
            </tr>
        </table>
        <hr><br>';

        // AJUSTE: Anchos exactos en TH y TD para alineación perfecta
        $html .= '<table border="1" cellpadding="4" cellspacing="0">
            <thead>
                <tr style="background-color:#dc3545; color:white; font-weight:bold; text-align:center;">
                    <th width="25%">Alumno</th>
                    <th width="10%">Grado</th>
                    <th width="25%">Representante</th>
                    <th width="12%">Cédula Rep.</th>
                    <th width="13%">Parentesco</th>
                    <th width="15%">Teléfono</th>
                </tr>
            </thead>
            <tbody>';

        $alumnos = Alumno::with('representante')->orderBy('grado')->orderBy('apellidos')->get();

        foreach ($alumnos as $alumno) {
            $nomAlumno = $alumno->apellidos . ', ' . $alumno->nombres;
            $nomRep = $alumno->representante ? $alumno->representante->apellido . ', ' . $alumno->representante->nombre : 'N/A';
            $cedRep = $alumno->representante ? $alumno->representante->cedula_representante : 'N/A';
            $telRep = $alumno->representante ? $alumno->representante->telefono_representante : 'N/A';

            // AJUSTE: Repetimos los mismos anchos (width) que en el encabezado
            $html .= '<tr>
                <td width="25%" align="left">'.$nomAlumno.'</td>
                <td width="10%" align="center">'.$alumno->grado.'</td>
                <td width="25%" align="left">'.$nomRep.'</td>
                <td width="12%" align="center">'.$cedRep.'</td>
                <td width="13%" align="center">'.$alumno->parentesco.'</td>
                <td width="15%" align="center">'.$telRep.'</td>
            </tr>';
        }
        $html .= '</tbody></table>';

        // AJUSTE: Pie de página mejorado (Igual al de Alumnos)
        $fechaVenezuela = Carbon::now('America/Caracas')->format('d/m/Y h:i:s A');
        $html .= '<br><br>
        <div style="border: 1px solid #ccc; background-color: #f9f9f9; padding: 10px; font-size: 9px; color: #555;">
            <strong>DOCUMENTO FIRMADO DIGITALMENTE</strong><br>
            Firma válida generada por el servidor seguro.<br>
            Generado por: '.Auth::user()->nombre_usuario.'<br>
            Fecha de Emisión: '.$fechaVenezuela.' (Hora Venezuela)
        </div>';

        $pdf->writeHTML($html, true, false, true, false, '');
        Bitacora::registrar('Generar Reporte (Firmado)', 'Representantes', 'Se generó listado de vinculación firmado.');
        $pdf->Output('Reporte_Alumnos_Representantes_Firmado.pdf', 'D');
    }

    public function generarReportePromedios(Request $request)
{
    // 1. Capturar filtros enviados desde JS
    $tipo = $request->query('tipo', 'general');
    $valor = $request->query('valor', '');

    date_default_timezone_set('America/Caracas');
    
    // Configuración PDF
    $pdf = new TCPDF('P', 'mm', 'A4', true, 'UTF-8', false);
    $pdf->SetCreator('Sistema DataManager');
    $pdf->SetAuthor(Auth::user()->nombre_usuario);
    $pdf->SetTitle('Reporte Oficial de Rendimiento Académico');
    
    // Firma Digital
    $certificado = 'file://' . storage_path('app/certificados/certificate.crt');
    $llavePrivada = 'file://' . storage_path('app/certificados/private.key');
    $rutaRealCert = storage_path('app/certificados/certificate.crt');

    if (file_exists($rutaRealCert)) {
        $info = array(
            'Name' => 'Dirección Fe y Alegría',
            'Location' => 'Maracaibo, Venezuela',
            'Reason' => 'Certificación de Rendimiento Académico',
            'ContactInfo' => 'admin@feyalegria.edu.ve',
        );
        $pdf->setSignature($certificado, $llavePrivada, '', '', 2, $info);
    }

    $pdf->SetMargins(15, 15, 15);
    $pdf->AddPage();

    // Encabezado
    $html = '
    <table border="0" cellpadding="5">
        <tr>
            <td width="15%"><img src="'.public_path('css/feyalegria.jpg').'" width="100"></td>
            <td width="85%">
                <h2 style="color:#003366;">E. T. Fe y Alegría "Lcdo. César David Rincón"</h2>
                <p>Reporte Oficial de Rendimiento Académico (Promedios)</p>
            </td>
        </tr>
    </table>
    <hr><br>';

    // --- LÓGICA DE FILTRADO ---
    $query = Alumno::query();
    $tituloTabla = "Grado / Sección"; 

    switch ($tipo) {
        case 'anio':
            $query->select('grado as etiqueta', DB::raw('avg(promedio) as promedio_grado'), DB::raw('count(*) as cantidad'))
                  ->where('grado', 'LIKE', "$valor%")
                  ->groupBy('grado')
                  ->orderBy('grado');
            $html .= '<h3 style="color:#444;">Filtro Aplicado: Año '.$valor.'</h3>';
            break;

        case 'seccion':
            $query->select('grado as etiqueta', DB::raw('avg(promedio) as promedio_grado'), DB::raw('count(*) as cantidad'))
                  ->where('grado', $valor)
                  ->groupBy('grado');
            $html .= '<h3 style="color:#444;">Filtro Aplicado: Sección '.$valor.'</h3>';
            break;

        case 'genero':
            if ($valor !== 'Todos' && $valor !== '') {
                $query->where('genero', $valor);
            }
            $query->select('genero as etiqueta', DB::raw('avg(promedio) as promedio_grado'), DB::raw('count(*) as cantidad'))
                  ->groupBy('genero');
            
            $tituloTabla = "Género";
            $html .= '<h3 style="color:#444;">Resumen por Género: '.($valor ?: 'Todos').'</h3>';
            break;

        default: // 'general'
            $query->select('grado as etiqueta', DB::raw('avg(promedio) as promedio_grado'), DB::raw('count(*) as cantidad'))
                  ->groupBy('grado')
                  ->orderBy('grado');
            $html .= '<h3 style="color:#444;">Resumen General por Grado</h3>';
            break;
    }

    $promediosData = $query->get();
    
    // Calcular promedio simple de la selección
    $promedioGeneral = 0;
    if ($promediosData->count() > 0) {
        $sumaPromedios = 0;
        $totalAlumnos = 0;
        foreach($promediosData as $d) {
             $sumaPromedios += ($d->promedio_grado * $d->cantidad);
             $totalAlumnos += $d->cantidad;
        }
        $promedioGeneral = $totalAlumnos > 0 ? ($sumaPromedios / $totalAlumnos) : 0;
    }

    // Tabla HTML
    $html .= '<table border="1" cellpadding="6" cellspacing="0">
        <thead>
            <tr style="background-color:#dc3545; color:white; font-weight:bold; text-align:center;">
                <th width="40%">'.$tituloTabla.'</th>
                <th width="30%">Matrícula</th>
                <th width="30%">Promedio</th>
            </tr>
        </thead>
        <tbody>';

    foreach ($promediosData as $dato) {
        $html .= '<tr>
            <td width="40%" align="center">'.$dato->etiqueta.'</td>
            <td width="30%" align="center">'.$dato->cantidad.' Estudiantes</td>
            <td width="30%" align="center"><b>'.number_format($dato->promedio_grado, 2).' pts</b></td>
        </tr>';
    }
    
    $html .= '<tr style="background-color:#f0f0f0; font-weight:bold;">
        <td width="70%" align="right" colspan="2">PROMEDIO (SELECCIÓN ACTUAL):</td>
        <td width="30%" align="center" style="color:#003366;">'.number_format($promedioGeneral, 2).' pts</td>
    </tr>';
    
    $html .= '</tbody></table>';

    // --- CORRECCIÓN: TRADUCCIÓN DE VARIABLES PARA EL PIE DE PÁGINA ---
    // Aquí convertimos "anio" -> "AÑO", "seccion" -> "SECCIÓN", etc.
    $tipoTexto = strtoupper($tipo);
    if ($tipo == 'anio') { $tipoTexto = 'AÑO'; }
    if ($tipo == 'seccion') { $tipoTexto = 'SECCIÓN'; }
    if ($tipo == 'genero') { $tipoTexto = 'GÉNERO'; }

    $fechaVenezuela = Carbon::now('America/Caracas')->format('d/m/Y h:i:s A');
    
    $html .= '<br><br><br>
    <div style="border: 1px solid #ccc; background-color: #f9f9f9; padding: 10px; font-size: 9px; color: #555;">
        <strong>CERTIFICACIÓN DE RENDIMIENTO</strong><br>
        Datos filtrados según criterio: <b>'.$tipoTexto.'</b> '.strtoupper($valor).'<br>
        Firmado digitalmente por: '.Auth::user()->nombre_usuario.'<br>
        Fecha de Emisión: '.$fechaVenezuela.' (Hora Venezuela)
    </div>';

    $pdf->writeHTML($html, true, false, true, false, '');
    Bitacora::registrar('Generar Reporte (Firmado)', 'Promedios', "Se generó reporte filtrado por $tipo.");
    $pdf->Output('Reporte_Promedios_Firmado.pdf', 'D');
}
}