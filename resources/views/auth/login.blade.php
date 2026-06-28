<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Login - Fe y Alegría</title>
    
    <link rel="stylesheet" href="{{ asset('css/style.css') }}">
    
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    
    <link rel="icon" href="{{ asset('css/feyalegria.ico') }}">
</head>
<body>

    <form action="{{ route('login.post') }}" method="POST">
        @csrf <img src="{{ asset('css/feyalegria.png') }}" alt="Logo">

        <h2 class="titulo">INICIAR SESIÓN</h2>

        @if ($errors->any())
            <div class="error-message">
                @foreach ($errors->all() as $error)
                    <p>{{ $error }}</p>
                @endforeach
            </div>
        @endif

        @if (session('mensaje'))
            <div class="error-message" style="background: #fff3cd; color: #856404; border-color: #ffeeba;">
                {{ session('mensaje') }}
            </div>
        @endif

        <label>
            <i class="fa-solid fa-user"></i>
            <input type="text" name="nombre_usuario" placeholder="Usuario" required autocomplete="off">
        </label>

        <label>
            <i class="fa-solid fa-lock"></i>
            <input type="password" name="contraseña" placeholder="Contraseña" required>
        </label>

        <input type="submit" id="Boton" value="INGRESAR">
    </form>

</body>
</html>