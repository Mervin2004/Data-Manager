<?php
// RUTA DE CONFIGURACIÓN OPENSSL PARA XAMPP (Windows)
$config = array(
    "config" => "C:/xampp/php/extras/ssl/openssl.cnf",
    "private_key_bits" => 2048,
    "private_key_type" => OPENSSL_KEYTYPE_RSA,
);

// Verificar que el archivo de configuración existe
if (!file_exists($config['config'])) {
    // Intento alternativo para otras versiones de XAMPP
    $config['config'] = "C:/xampp/apache/conf/openssl.cnf";
    if (!file_exists($config['config'])) {
        die("ERROR: No encuentro openssl.cnf en C:/xampp. Verifica tu instalación.");
    }
}

$dn = array(
    "countryName" => "VE",
    "stateOrProvinceName" => "Zulia",
    "localityName" => "Maracaibo",
    "organizationName" => "Fe y Alegria",
    "organizationalUnitName" => "Direccion",
    "commonName" => "Sistema Data Manager",
    "emailAddress" => "admin@feyalegria.edu.ve"
);

// 1. Generar Llave Privada
$privkey = openssl_pkey_new($config);
if (!$privkey) die("Fallo al crear llave privada: " . openssl_error_string());

// 2. Generar CSR
$csr = openssl_csr_new($dn, $privkey, $config);
if (!$csr) die("Fallo al crear CSR: " . openssl_error_string());

// 3. Firmar Certificado
$x509 = openssl_csr_sign($csr, null, $privkey, 3650, $config);
if (!$x509) die("Fallo al firmar: " . openssl_error_string());

// 4. Exportar a Strings
openssl_x509_export($x509, $cert_out); // El certificado no necesita config para exportar
openssl_pkey_export($privkey, $pkey_out, null, $config); // La llave privada SÍ necesita config

// 5. Guardar
$path = __DIR__ . '/../storage/app/certificados/';
if (!file_exists($path)) mkdir($path, 0755, true);

file_put_contents($path . 'certificate.crt', $cert_out);
file_put_contents($path . 'private.key', $pkey_out);

echo "<h1>¡Certificados Regenerados Correctamente!</h1>";
echo "<pre>" . htmlspecialchars($pkey_out) . "</pre>"; // Muestra la llave para verificar visualmente
?>