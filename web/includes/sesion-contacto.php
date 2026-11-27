<?php
function opcionesCookieSesionContacto()
{
    $scriptPath = parse_url($_SERVER['SCRIPT_NAME'] ?? '/', PHP_URL_PATH);
    $scriptDirectory = dirname(is_string($scriptPath) ? $scriptPath : '/');
    if (basename($scriptDirectory) === 'paginas') {
        $scriptDirectory = dirname($scriptDirectory);
    }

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

    $httpsActivo = !empty($_SERVER['HTTPS']) && strtolower((string) $_SERVER['HTTPS']) !== 'off';

    return [
        'path' => $cookiePath,
        'secure' => $httpsActivo,
        'httponly' => true,
        'samesite' => 'Lax',
    ];
}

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

function eliminarCookieSesionContacto()
{
    $opcionesCookie = opcionesCookieSesionContacto();
    $opcionesCookie['expires'] = time() - 3600;
    setcookie(session_name(), '', $opcionesCookie);
}
