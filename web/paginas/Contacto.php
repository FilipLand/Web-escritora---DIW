<?php
// Inicia una sesión solo si se aceptaron cookies; el formulario también funciona sin ellas.
require_once __DIR__ . '/../includes/sesion-contacto.php';
$cookieChoice = isset($_GET['cookies']) && $_GET['cookies'] === 'accepted' ? 'accepted' : 'rejected';
$csrfToken = '';
if ($cookieChoice === 'accepted') {
    iniciarSesionContacto();
    if (empty($_SESSION['contacto_csrf'])) {
        $_SESSION['contacto_csrf'] = bin2hex(random_bytes(32));
    }
    $csrfToken = $_SESSION['contacto_csrf'];
} elseif (isset($_COOKIE[session_name()])) {
    eliminarCookieSesionContacto();
}
// Configura los metadatos y las rutas relativos a esta página interior.
$rutaBase = '../';
$paginaActual = 'contacto';
$tituloPagina = 'Contacto | Ester López Ramos';
$descripcionPagina = 'Contacta con Ester López Ramos, escritora de fantasía juvenil, para consultas, propuestas de prensa y eventos.';
$urlCanonica = 'https://www.esterlibros.es/paginas/Contacto.php';
$mostrarBanner = false;
// Reutiliza las plantillas comunes de cabecera y navegación.
include __DIR__ . '/../templates/cabezado.php';
include __DIR__ . '/../templates/menu.php';
// El controlador redirige aquí con un estado para mostrar el resultado del envío.
$estado = isset($_GET['estado']) ? (string) $_GET['estado'] : '';
?>

<main id="contenido" class="page-main" tabindex="-1">
    <!-- Presentación de la página y medios de contacto de la autora. -->
    <section class="page-heading section-wrap">
        <p class="eyebrow">Estoy al otro lado</p>
        <h1>Contacto</h1>
        <p class="lead">Para consultas sobre mis libros, propuestas, prensa o eventos, puedes escribirme mediante el formulario o por correo electrónico.</p>
    </section>

    <!-- Distribuye el perfil de contacto y el formulario en dos columnas. -->
    <section class="contact-layout section-wrap">
        <div class="contact-profile">
            <a class="contact-portrait" href="../index.php" aria-label="Volver al inicio">
                <img src="../images/autora-escritora.png" alt="Retrato de Ester López Ramos en una librería">
                <span class="image-caption">Retrato · pulsa para volver al inicio</span>
            </a>
            <h2>Ester López Ramos</h2>
            <p>Escritora de fantasía juvenil</p>
            <a class="contact-email" href="mailto:contacto@ester.com">contacto@ester.com <span aria-hidden="true">↗</span></a>
            <div class="social-block">
                <h3>También en redes</h3>
                <div class="social-links">
                    <a href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer" aria-label="Instagram (se abre en una pestaña nueva)">Instagram <span aria-hidden="true">↗</span></a>
                    <a href="https://www.facebook.com/" target="_blank" rel="noopener noreferrer" aria-label="Facebook (se abre en una pestaña nueva)">Facebook <span aria-hidden="true">↗</span></a>
                    <a href="https://x.com/" target="_blank" rel="noopener noreferrer" aria-label="X (se abre en una pestaña nueva)">X <span aria-hidden="true">↗</span></a>
                    <a href="https://www.youtube.com/" target="_blank" rel="noopener noreferrer" aria-label="YouTube (se abre en una pestaña nueva)">YouTube <span aria-hidden="true">↗</span></a>
                    <a href="https://www.escritores.org/" target="_blank" rel="noopener noreferrer" aria-label="Web de escritoras (se abre en una pestaña nueva)">Web de escritoras <span aria-hidden="true">↗</span></a>
                </div>
            </div>
        </div>

        <div class="contact-form-panel">
            <p class="eyebrow">Cuéntame</p>
            <h2>Envíame un mensaje</h2>
            <!-- Informa del resultado de la última petición cuando el controlador redirige. -->
            <?php if ($estado === 'enviado'): ?>
                <p class="form-feedback form-feedback-success" role="status">Tu mensaje se ha enviado correctamente. Gracias por escribirme.</p>
            <?php elseif ($estado === 'no-disponible'): ?>
                <p class="form-feedback form-feedback-error" role="alert">El servidor no pudo enviar tu mensaje. Escríbeme directamente a <a href="mailto:contacto@ester.com">contacto@ester.com</a>.</p>
            <?php elseif ($estado === 'datos'): ?>
                <p class="form-feedback form-feedback-error" role="alert">Revisa nombre, correo electrónico, mensaje y consentimiento; comprueba que el correo tenga un formato válido.</p>
            <?php elseif ($estado === 'sesion'): ?>
                <p class="form-feedback form-feedback-error" role="alert">No se pudo validar el formulario. Recarga la página e inténtalo de nuevo.</p>
            <?php elseif ($estado === 'origen'): ?>
                <p class="form-feedback form-feedback-error" role="alert">No se pudo verificar el origen del envío. Vuelve a abrir esta página e inténtalo de nuevo.</p>
            <?php endif; ?>
            <!-- Los campos HTML y el controlador formulario.php validan los mismos límites. -->
            <form class="contact-form" action="../formulario.php" method="post">
                <p class="form-instructions">Los campos indicados como obligatorios y el consentimiento son necesarios.</p>
                <input type="hidden" name="cookie_choice" value="<?= htmlspecialchars($cookieChoice, ENT_QUOTES, 'UTF-8') ?>">
                <?php if ($cookieChoice === 'accepted'): ?>
                    <input type="hidden" name="csrf_token" value="<?= htmlspecialchars($csrfToken, ENT_QUOTES, 'UTF-8') ?>">
                <?php endif; ?>
                <div class="form-row">
                    <div class="form-field">
                        <label for="nombre">Nombre <span class="required-indicator">(obligatorio)</span></label>
                        <input id="nombre" name="nombre" type="text" autocomplete="name" maxlength="100" required>
                    </div>
                    <div class="form-field">
                        <label for="email">Correo electrónico <span class="required-indicator">(obligatorio)</span></label>
                        <input id="email" name="email" type="email" autocomplete="email" maxlength="254" required>
                    </div>
                </div>
                <div class="form-field">
                    <label for="asunto">Asunto <span class="optional">(opcional)</span></label>
                    <input id="asunto" name="asunto" type="text" maxlength="120" value="<?= isset($_GET['asunto']) && $_GET['asunto'] === 'libro' ? 'Consulta sobre un libro' : '' ?>">
                </div>
                <div class="form-field">
                    <label for="mensaje">Mensaje <span class="required-indicator">(obligatorio)</span></label>
                    <textarea id="mensaje" name="mensaje" rows="6" maxlength="5000" required></textarea>
                </div>
                <div class="check-row consent-row">
                    <input id="consentimiento" type="checkbox" name="consentimiento" value="1" required>
                    <div>
                        <label for="consentimiento">He leído y acepto el tratamiento de mis datos personales para responder a este mensaje <span class="required-indicator">(obligatorio)</span>.</label>
                        <a href="AvisoLegal.php#privacidad">Consultar la información de privacidad</a>
                    </div>
                </div>
                <button class="button button-dark" type="submit">Enviar mensaje <span aria-hidden="true">→</span></button>
                <!-- Reitera brevemente el uso previsto de los datos enviados. -->
                <p class="form-privacy">Los datos se utilizarán únicamente para responder a tu consulta. Más información en la <a href="AvisoLegal.php#privacidad">política de privacidad</a>.</p>
            </form>
        </div>
    </section>
</main>

<!-- Cierra la estructura compartida del sitio. -->
<?php include __DIR__ . '/../templates/piePagina.php'; ?>
