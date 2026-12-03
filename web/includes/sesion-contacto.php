<?php
// BLOQUE 1: CONFIGURACIÓN DE LA COOKIE DE SESIÓN
// Calcula la ruta compartida por todas las páginas de la web.
function opcionesCookieSesionContacto()
{
    $scriptPath = parse_url($_SERVER['SCRIPT_NAME'] ?? '/', PHP_URL_PATH);
    $scriptDirectory = dirname(is_string($scriptPath) ? $scriptPath : '/');

    // Cuando el script está dentro de paginas/, la sesión debe compartir el directorio superior.
    if (basename($scriptDirectory) === 'paginas') {
        $scriptDirectory = dirname($scriptDirectory);
    }

    // Convierte rutas de Windows a una ruta web y protege los segmentos con codificación URL.
    $scriptDirectory = rtrim(str_replace('\\', '/', $scriptDirectory), '/');
    if ($scriptDirectory === '' || $scriptDirectory === '.') {
        $cookiePath = '/';
    } else {
        $segments = explode('/', trim($scriptDirectory, '/'));
        $segments = array_map(static function ($segment) {
            return rawurlencode(rawurldecode($segment));
        }, $segments);
        $cookiePath = '/' . implode('/', $segments) . '/';
    }

    // Secure solo se activa cuando la petición usa HTTPS.
    $httpsActivo = !empty($_SERVER['HTTPS']) && strtolower((string) $_SERVER['HTTPS']) !== 'off';

    // HttpOnly impide que JavaScript acceda a la cookie; Lax restringe su envío entre sitios.
    return [
        'path' => $cookiePath,
        'secure' => $httpsActivo,
        'httponly' => true,
        'samesite' => 'Lax',
    ];
}

// BLOQUE 2: INICIO CONTROLADO DE SESIÓN
// Reutiliza una sesión existente o configura una nueva antes de iniciarla.
function iniciarSesionContacto()
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }

    session_set_cookie_params(array_merge(['lifetime' => 0], opcionesCookieSesionContacto()));

    foreach (['session.use_strict_mode' => '1', 'session.use_only_cookies' => '1'] as $opcion => $valor) {
        if (ini_set($opcion, $valor) === false) {
            throw new RuntimeException('No se pudo aplicar la configuración segura de sesión.');
        }
    }

    if (!session_start()) {
        throw new RuntimeException('No se pudo iniciar la sesión del formulario de contacto.');
    }
}

// BLOQUE 3: ELIMINACIÓN DE LA COOKIE
// Crea una cookie con fecha pasada para que el navegador la elimine.
function eliminarCookieSesionContacto()
{
    $opcionesCookie = opcionesCookieSesionContacto();
    $opcionesCookie['expires'] = time() - 3600;
    setcookie(session_name(), '', $opcionesCookie);
}
