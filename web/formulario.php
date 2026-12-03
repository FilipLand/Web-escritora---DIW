<?php
// BLOQUE 1: CONTROL DE MÉTODO HTTP
// Este endpoint solo debe recibir envíos del formulario mediante POST.
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    header('Allow: POST');
    exit('Método no permitido.');
}

// BLOQUE 2: ELECCIÓN DE COOKIES Y VALIDACIÓN CSRF
// Mantiene la validación por sesión únicamente cuando el usuario aceptó las cookies.
require_once __DIR__ . '/includes/sesion-contacto.php';
$cookieChoice = isset($_POST['cookie_choice']) && $_POST['cookie_choice'] === 'accepted' ? 'accepted' : 'rejected';
$queryCookies = '&cookies=' . $cookieChoice;

if ($cookieChoice === 'accepted') {
    // Recupera o inicia la sesión y compara el token enviado con el guardado.
    iniciarSesionContacto();
    $tokenEnviado = isset($_POST['csrf_token']) ? (string) $_POST['csrf_token'] : '';
    $tokenSesion = isset($_SESSION['contacto_csrf']) ? (string) $_SESSION['contacto_csrf'] : '';
    if ($tokenEnviado === '' || $tokenSesion === '' || !hash_equals($tokenSesion, $tokenEnviado)) {
        header('Location: paginas/Contacto.php?estado=sesion' . $queryCookies, true, 303);
        exit;
    }
} else {
    // Sin sesión se verifica que el envío proceda del mismo sitio web.
    $esquemaPeticion = !empty($_SERVER['HTTPS']) && strtolower((string) $_SERVER['HTTPS']) !== 'off' ? 'https' : 'http';
    $hostPeticion = isset($_SERVER['HTTP_HOST']) ? (string) $_SERVER['HTTP_HOST'] : '';
    $origenEnviado = isset($_SERVER['HTTP_ORIGIN']) ? (string) $_SERVER['HTTP_ORIGIN'] : '';
    if ($origenEnviado === '' && isset($_SERVER['HTTP_REFERER'])) {
        $origenEnviado = (string) $_SERVER['HTTP_REFERER'];
    }

    $partesOrigen = $origenEnviado !== '' ? parse_url($origenEnviado) : false;
    $partesPeticion = $hostPeticion !== '' ? parse_url($esquemaPeticion . '://' . $hostPeticion) : false;
    $origenValido = is_array($partesOrigen)
        && is_array($partesPeticion)
        && isset($partesOrigen['scheme'], $partesOrigen['host'], $partesPeticion['host'])
        && strtolower($partesOrigen['scheme']) === $esquemaPeticion
        && strtolower($partesOrigen['host']) === strtolower($partesPeticion['host'])
        && ($partesOrigen['port'] ?? ($esquemaPeticion === 'https' ? 443 : 80))
            === ($partesPeticion['port'] ?? ($esquemaPeticion === 'https' ? 443 : 80))
        && !isset($partesOrigen['user'])
        && !isset($partesOrigen['pass']);

    if (!$origenValido) {
        header('Location: paginas/Contacto.php?estado=origen' . $queryCookies, true, 303);
        exit;
    }
}

// BLOQUE 3: NORMALIZACIÓN DE LOS DATOS
// Elimina espacios exteriores sin cambiar el contenido interno introducido por el usuario.
$nombre = isset($_POST['nombre']) ? trim((string) $_POST['nombre']) : '';
$email = isset($_POST['email']) ? trim((string) $_POST['email']) : '';
$asunto = isset($_POST['asunto']) ? trim((string) $_POST['asunto']) : '';
$mensaje = isset($_POST['mensaje']) ? trim((string) $_POST['mensaje']) : '';
$consentimiento = isset($_POST['consentimiento']) && $_POST['consentimiento'] === '1';

// BLOQUE 4: VALIDACIÓN DE LOS CAMPOS
// Rechaza campos vacíos, formatos inválidos, excesos de longitud o falta de consentimiento.
if (
    $nombre === ''
    || strlen($nombre) > 100
    || !filter_var($email, FILTER_VALIDATE_EMAIL)
    || strlen($email) > 254
    || strlen($asunto) > 120
    || $mensaje === ''
    || strlen($mensaje) > 5000
    || !$consentimiento
) {
    header('Location: paginas/Contacto.php?estado=datos' . $queryCookies, true, 303);
    exit;
}

// BLOQUE 5: PREPARACIÓN SEGURA DEL CORREO
// Elimina saltos de línea para evitar introducir cabeceras de correo no autorizadas.
$nombreSeguro = preg_replace('/[\r\n]+/', ' ', $nombre);
$asuntoSeguro = preg_replace('/[\r\n]+/', ' ', $asunto);

// Construye el asunto, el cuerpo y los encabezados del mensaje.
$asuntoCorreo = 'Mensaje desde EsterLibros.es';
if ($asuntoSeguro !== '') {
    $asuntoCorreo .= ' - ' . $asuntoSeguro;
}
$cuerpo = "Nombre: {$nombreSeguro}\nCorreo: {$email}\n\nMensaje:\n{$mensaje}\n";
$cabeceras = [
    'From: Web EsterLibros <web@esterlibros.es>',
    'Reply-To: ' . $email,
    'Content-Type: text/plain; charset=UTF-8',
];

// BLOQUE 6: ENVÍO Y RESPUESTA
// No revela detalles internos si la función mail no puede completar el envío.
if (!mail('contacto@ester.com', $asuntoCorreo, $cuerpo, implode("\r\n", $cabeceras))) {
    header('Location: paginas/Contacto.php?estado=no-disponible' . $queryCookies, true, 303);
    exit;
}

// Consume el token de sesión, si existe, y confirma el envío mediante redirección.
if ($cookieChoice === 'accepted') {
    unset($_SESSION['contacto_csrf']);
}
header('Location: paginas/Contacto.php?estado=enviado' . $queryCookies, true, 303);
exit;