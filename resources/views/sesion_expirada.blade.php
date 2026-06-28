<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Sesión Expirada</title>
    <link rel="stylesheet" href="{{ asset('css/style.css') }}">
    <link rel="icon" href="{{ asset('css/feyalegria.ico') }}">
</head>
<body>
    <div class="mensaje-expirado">
        <div class="icono-expirado">⏰</div>
        <h2>Sesión Expirada</h2>
        <p>Su sesión ha expirado por inactividad. Por favor, ingrese nuevamente.</p>
        <a href="{{ route('login') }}" class="btn-login">Iniciar Sesión</a>
    </div>
</body>
</html>