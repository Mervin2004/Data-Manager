<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Reporte de Auditoría</title>
    <style>
        /* Estilos Generales */
        body { 
            font-family: Arial, sans-serif; 
            font-size: 12px; 
            color: #333; 
        }

        /* --- EL TRUCO PARA QUITAR ENCABEZADOS DEL NAVEGADOR --- */
        @page {
            margin: 0; /* Esto elimina los textos automáticos de fecha y título */
            size: auto;
        }

        @media print {
            body {
                margin: 2cm; /* Le devolvemos el margen al contenido para que no salga pegado al borde */
            }
            .no-print { display: none; }
        }
        /* ------------------------------------------------------- */
        
        /* Estilos del Encabezado Centrado */
        .header { 
            text-align: center; 
            margin-bottom: 20px; 
            border-bottom: 2px solid #333; 
            padding-bottom: 15px; 
            width: 100%;
            margin-top: 1cm; /* Un poco de aire extra arriba */
        }
        
        .header h2 { margin: 0 0 5px 0; font-size: 18px; text-transform: uppercase; }
        .header h3 { margin: 0 0 10px 0; font-size: 14px; font-weight: normal; }
        .header p { margin: 0; font-size: 11px; color: #555; }

        .info { margin-bottom: 20px; font-size: 14px; }
        
        /* Tabla */
        table { width: 100%; border-collapse: collapse; margin-top: 10px; }
        th { background-color: #eee; border: 1px solid #333; padding: 6px; text-align: left; font-size: 11px; }
        td { border: 1px solid #ccc; padding: 6px; vertical-align: top; }
        
        .accion { font-weight: bold; }
        
        /* Estilos para el botón de pantalla (no impresión) */
        .btn-imprimir {
            padding: 10px 20px; 
            background: #333; 
            color: white; 
            cursor: pointer; 
            margin: 20px; 
            border: none; 
            border-radius: 4px;
        }
    </style>
</head>
<body onload="window.print()">

    <button class="no-print btn-imprimir" onclick="window.print()">
        🖨️ Imprimir / Guardar PDF
    </button>

    <div class="header">
        <h2>E.T. Fe y Alegría Lcdo. César David Rincón</h2>
        <h2 style="font-size: 16px; margin-top: 5px;">Reporte de Auditoría y Seguridad</h2>
        
        <p>Generado el: {{ $fecha->timezone('America/Caracas')->format('d/m/Y h:i A') }}</p>
    </div>

    <div class="info">
        <strong>Filtro de Usuario:</strong> {{ $filtroUsuario == '' ? 'TODOS' : $filtroUsuario }} <br>
        <strong>Rango de Datos:</strong> 
        @if($filtroRango == 'todo') HISTORIAL COMPLETO
        @elseif($filtroRango == 'semana') ÚLTIMOS 7 DÍAS
        @else ÚLTIMOS 100 MOVIMIENTOS
        @endif
    </div>

    <table>
        <thead>
            <tr>
                <th style="width: 15%">Fecha / Hora</th>
                <th style="width: 15%">Usuario</th>
                <th style="width: 15%">Acción</th>
                <th style="width: 15%">Módulo</th>
                <th>Detalles</th>
            </tr>
        </thead>
        <tbody>
            @foreach($registros as $row)
            <tr>
                <td>
                    {{ $row->created_at->timezone('America/Caracas')->format('d/m/Y') }} <br>
                    {{ $row->created_at->timezone('America/Caracas')->format('h:i A') }}
                </td>
                <td>
                    {{ $row->usuario }} <br>
                    <small style="color: #666">({{ $row->rol }})</small>
                </td>
                <td class="accion">{{ $row->accion }}</td>
                <td>{{ $row->modulo }}</td>
                <td>
                    {{ $row->detalles }} <br>
                    <small style="color: #666">IP: {{ $row->ip_address }}</small>
                </td>
            </tr>
            @endforeach
        </tbody>
    </table>

    <div style="margin-top: 30px; text-align: center; font-size: 10px; color: #666;">
        Fin del reporte - Total de registros: {{ count($registros) }}
    </div>

</body>
</html>