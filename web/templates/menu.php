<?php
// Define valores de respaldo para poder reutilizar la navegación desde distintas páginas.
$rutaBase = $rutaBase ?? '';
$paginaActual = $paginaActual ?? '';
// Cada entrada asocia una clave de página con el texto y su URL correspondiente.
$navegacion = [
    'libros' => ['Mis libros', $rutaBase . 'paginas/MisLibros.php'],
    'contacto' => ['Contacto', $rutaBase . 'paginas/Contacto.php'],
    'sobre-mi' => ['Sobre mí', $rutaBase . 'paginas/SobreMi.php'],
    'eventos' => ['Eventos', $rutaBase . 'paginas/Eventos.php'],
    'prensa' => ['Prensa', $rutaBase . 'paginas/Prensa.php'],
];
?>
<!-- Navegación compartida; la página actual se identifica mediante aria-current. -->
<nav class="site-nav" aria-label="Navegación principal">
    <?php if ($rutaBase !== '' || $paginaActual === 'inicio'): ?>
        <a class="nav-brand" href="<?= htmlspecialchars($rutaBase, ENT_QUOTES, 'UTF-8') ?>index.php" aria-label="Ester López Ramos, inicio">
            <img src="<?= htmlspecialchars($rutaBase, ENT_QUOTES, 'UTF-8') ?>images/logo-ester.svg" alt="">
            <span>Ester López Ramos<small>Escritora</small></span>
        </a>
    <?php endif; ?>
    <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="primary-links">
        <span class="menu-toggle-lines" aria-hidden="true"></span>
        <span class="sr-only">Abrir menú</span>
    </button>
    <!-- El menú desplegable y el buscador comparten el contenedor que controla el JavaScript. -->
    <div class="nav-content" id="primary-links">
        <ul class="nav-links">
            <?php foreach ($navegacion as $clave => $elemento): ?>
                <li>
                    <a href="<?= htmlspecialchars($elemento[1], ENT_QUOTES, 'UTF-8') ?>"
                       <?= $paginaActual === $clave ? 'aria-current="page"' : '' ?>>
                        <?= htmlspecialchars($elemento[0], ENT_QUOTES, 'UTF-8') ?>
                    </a>
                </li>
            <?php endforeach; ?>
        </ul>
        <form class="nav-search" role="search" action="<?= htmlspecialchars($rutaBase, ENT_QUOTES, 'UTF-8') ?>paginas/MisLibros.php" method="get">
            <label class="sr-only" for="site-search">Buscar libros</label>
            <input id="site-search" type="search" name="buscar" placeholder="Buscar libros">
            <button type="submit" aria-label="Buscar">⌕</button>
        </form>
    </div>
    <button class="a11y-toggle" type="button" data-a11y-toggle aria-expanded="false" aria-controls="a11y-panel">
        <span aria-hidden="true">Aa</span>
        <span>Accesibilidad</span>
    </button>
    <div class="a11y-panel" id="a11y-panel" data-a11y-panel role="group" aria-label="Opciones de accesibilidad" hidden>
        <div class="a11y-panel-header">
            <h2>Accesibilidad</h2>
            <button class="a11y-close" type="button" data-a11y-close aria-label="Cerrar opciones de accesibilidad">×</button>
        </div>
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
    </div>
</nav>