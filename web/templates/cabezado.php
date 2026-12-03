<?php
// Usa valores por defecto para que la plantilla también pueda incluirse sin configuración previa.
$rutaBase = $rutaBase ?? '';
$tituloPagina = $tituloPagina ?? 'Ester López Ramos | Escritora';
$descripcionPagina = $descripcionPagina ?? 'Web oficial de Ester López Ramos, escritora de fantasía juvenil.';
$urlCanonica = $urlCanonica ?? 'https://www.esterlibros.es/';
$imagenSocial = $imagenSocial ?? 'https://www.esterlibros.es/images/autora-escritora.png';
?>
<!-- Abre el documento y compone los metadatos con valores escapados para HTML. -->
<!doctype html>
<html lang="es">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="description" content="<?= htmlspecialchars($descripcionPagina, ENT_QUOTES, 'UTF-8') ?>">
    <meta name="author" content="Ester López Ramos">
    <meta name="theme-color" content="#BDE0BC">
    <?php if (!empty($robots)): ?>
        <meta name="robots" content="<?= htmlspecialchars($robots, ENT_QUOTES, 'UTF-8') ?>">
    <?php endif; ?>
    <title><?= htmlspecialchars($tituloPagina, ENT_QUOTES, 'UTF-8') ?></title>
    <link rel="canonical" href="<?= htmlspecialchars($urlCanonica, ENT_QUOTES, 'UTF-8') ?>">
    <meta property="og:locale" content="es_ES">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="Ester López Ramos">
    <meta property="og:title" content="<?= htmlspecialchars($tituloPagina, ENT_QUOTES, 'UTF-8') ?>">
    <meta property="og:description" content="<?= htmlspecialchars($descripcionPagina, ENT_QUOTES, 'UTF-8') ?>">
    <meta property="og:url" content="<?= htmlspecialchars($urlCanonica, ENT_QUOTES, 'UTF-8') ?>">
    <meta property="og:image" content="<?= htmlspecialchars($imagenSocial, ENT_QUOTES, 'UTF-8') ?>">
    <meta property="og:image:alt" content="Retrato de Ester López Ramos en una librería">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="<?= htmlspecialchars($tituloPagina, ENT_QUOTES, 'UTF-8') ?>">
    <meta name="twitter:description" content="<?= htmlspecialchars($descripcionPagina, ENT_QUOTES, 'UTF-8') ?>">
    <meta name="twitter:image" content="<?= htmlspecialchars($imagenSocial, ENT_QUOTES, 'UTF-8') ?>">
    <meta name="twitter:image:alt" content="Retrato de Ester López Ramos en una librería">
    <link rel="icon" href="<?= htmlspecialchars($rutaBase, ENT_QUOTES, 'UTF-8') ?>images/favicon.svg" type="image/svg+xml">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Libre+Baskerville:wght@400;700&family=Montserrat:wght@400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="<?= htmlspecialchars($rutaBase, ENT_QUOTES, 'UTF-8') ?>css/styles.css?v=<?= filemtime(__DIR__ . '/../css/styles.css') ?>">
    <script src="<?= htmlspecialchars($rutaBase, ENT_QUOTES, 'UTF-8') ?>js/funciones.js?v=<?= filemtime(__DIR__ . '/../js/funciones.js') ?>" defer></script>
    <?php if (!empty($datosEstructurados)): ?>
        <script type="application/ld+json"><?= json_encode($datosEstructurados, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) ?></script>
    <?php endif; ?>
</head>
<body class="<?= ($paginaActual ?? '') === 'inicio' ? 'home-page' : '' ?>">
    <div class="page-loader" data-page-loader role="status" aria-live="polite" aria-atomic="true" hidden>
        <div class="page-loader-card">
            <div class="page-loader-book" aria-hidden="true">
                <span class="page-loader-page page-loader-page-left"></span>
                <span class="page-loader-page page-loader-page-right"></span>
                <span class="page-loader-leaf"></span>
                <span class="page-loader-cover"></span>
            </div>
            <p>Cargando la página...</p>
        </div>
    </div>
    <!-- Enlace de accesibilidad que permite saltar directamente al contenido principal. -->
    <a class="skip-link" href="#contenido">Saltar al contenido</a>
    <button class="a11y-toggle" type="button" data-a11y-toggle aria-expanded="false" aria-controls="a11y-panel">
        <span aria-hidden="true">Aa</span>
        <span>Accesibilidad</span>
    </button>
    <aside class="a11y-panel" id="a11y-panel" data-a11y-panel aria-label="Opciones de accesibilidad" hidden>
        <h2>Accesibilidad</h2>
        <p>Personaliza la lectura y la interacción de la página.</p>
        <div class="a11y-actions">
            <button type="button" data-a11y-font="decrease" aria-label="Reducir tamaño del texto">A−</button>
            <button type="button" data-a11y-font="reset" aria-label="Restablecer tamaño del texto">A</button>
            <button type="button" data-a11y-font="increase" aria-label="Aumentar tamaño del texto">A+</button>
        </div>
        <button class="a11y-option" type="button" data-a11y-contrast aria-pressed="false">Alto contraste</button>
        <button class="a11y-option" type="button" data-a11y-links aria-pressed="false">Subrayar enlaces</button>
        <button class="a11y-option" type="button" data-a11y-motion aria-pressed="false">Reducir movimiento</button>
        <button class="a11y-reset" type="button" data-a11y-reset>Restablecer opciones</button>
    </aside>
    <!-- El banner audiovisual solo aparece en las páginas que lo solicitan. -->
    <?php if (!empty($mostrarBanner)): ?>
        <header class="hero-banner">
            <div class="hero-brand">
                <a class="brand-mark" href="index.php" aria-label="Ester López Ramos, inicio">
                    <img src="images/logo-ester.svg" alt="">
                    <span>Ester López Ramos</span>
                    <small>Escritora</small>
                </a>
            </div>
            <div class="hero-media">
                <video class="hero-video" autoplay muted loop playsinline preload="metadata" poster="images/banner-fantasia.svg" aria-label="Carrusel audiovisual de libros y fantasía">
                    <source src="../archivos/Carrusel/Carrusel%20de%20im%C3%A1genes_720p.mp4" type="video/mp4">
                </video>
                <button class="hero-video-toggle" type="button" data-video-toggle aria-label="Pausar el vídeo">
                    <span aria-hidden="true">Ⅱ</span> Pausar vídeo
                </button>
            </div>
        </header>
    <?php endif; ?>