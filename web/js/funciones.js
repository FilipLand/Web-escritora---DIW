// BLOQUE 1: CARGADOR DE LA PÁGINA
// Encierra el código en una función que se ejecuta inmediatamente (IIFE).
// Así las variables internas no quedan disponibles fuera de este bloque.
(function () {
    // Busca el elemento que muestra la animación de carga.
    const pageLoader = document.querySelector('[data-page-loader]');

    // Si no existe o la página ya terminó de cargar, no hace falta continuar.
    if (!pageLoader || document.readyState === 'complete') {
        return;
    }

    // Guarda cuándo empezó el cargador para controlar su tiempo mínimo visible.
    const startedAt = Date.now();

    // Reduce el tiempo y activa la versión corta si el usuario prefiere menos movimiento.
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const minimumVisibleTime = reducedMotion ? 180 : 500;

    // Evita que el cargador se oculte varias veces por distintos eventos.
    let hideRequested = false;

    // Oculta el cargador después de esperar el tiempo mínimo necesario.
    function hidePageLoader() {
        if (hideRequested) {
            return;
        }

        hideRequested = true;
        const remainingTime = Math.max(0, minimumVisibleTime - (Date.now() - startedAt));
        window.setTimeout(function () {
            pageLoader.classList.add('is-hiding');
            document.body.removeAttribute('aria-busy');
            window.setTimeout(function () {
                pageLoader.hidden = true;
                pageLoader.classList.remove('is-hiding');
            }, 220);
        }, remainingTime);
    }

    // Hace visible el cargador y avisa a lectores de pantalla que la página está ocupada.
    pageLoader.hidden = false;
    document.body.setAttribute('aria-busy', 'true');

    // Devuelve una promesa que termina cuando una imagen carga o genera un error.
    function waitForImage(image) {
        if (image.complete) {
            return Promise.resolve();
        }

        return new Promise(function (resolve) {
            function finishLoading() {
                resolve();
            }

            image.addEventListener('load', finishLoading, { once: true });
            image.addEventListener('error', finishLoading, { once: true });
            if (image.complete) {
                finishLoading();
            }
        });
    }

    // Obtiene todas las imágenes que no usan carga diferida (lazy loading).
    const imagesReady = Array.from(document.images)
        .filter(function (image) { return image.loading !== 'lazy'; })
        .map(waitForImage);

    // Espera a las imágenes antes de ocultar el cargador.
    Promise.all(imagesReady).then(hidePageLoader, function (error) {
        console.error('No se pudieron comprobar todos los recursos visuales.', error);
        hidePageLoader();
    });

    // También oculta el cargador con los eventos normales de carga del navegador.
    window.addEventListener('load', hidePageLoader, { once: true });
    window.addEventListener('pageshow', hidePageLoader, { once: true });

    // Límite de seguridad: el cargador no puede permanecer visible más de 6 segundos.
    window.setTimeout(hidePageLoader, 6000);
}());

// BLOQUE 2: INICIALIZACIÓN GENERAL
// Espera a que el HTML esté listo antes de buscar elementos y añadir eventos.
document.addEventListener('DOMContentLoaded', function () {
    // Elementos del panel de opciones de accesibilidad.
    const a11yToggle = document.querySelector('[data-a11y-toggle]');
    const a11yPanel = document.querySelector('[data-a11y-panel]');
    const a11yClose = document.querySelector('[data-a11y-close]');
    const siteNav = a11yToggle ? a11yToggle.closest('.site-nav') : null;

    // Nombre usado para guardar las preferencias de accesibilidad en el navegador.
    const a11yKey = 'ester-accessibility-v1';
    const a11yRoot = document.body;

    // Valores predeterminados: tamaño normal y opciones desactivadas.
    let a11yOptions = {
        textSize: 100,
        contrast: false,
        links: false,
        motion: false,
    };

    // Intenta recuperar las preferencias guardadas anteriormente.
    try {
        const savedOptions = window.localStorage.getItem(a11yKey);
        if (savedOptions) {
            const parsedOptions = JSON.parse(savedOptions);
            if (parsedOptions && typeof parsedOptions === 'object' && !Array.isArray(parsedOptions)) {
                // Limita el tamaño del texto para evitar valores extremos.
                if (Number.isFinite(parsedOptions.textSize)) {
                    a11yOptions.textSize = Math.min(200, Math.max(90, parsedOptions.textSize));
                }

                // Solo recupera las opciones que tienen un valor booleano válido.
                ['contrast', 'links', 'motion'].forEach(function (key) {
                    if (typeof parsedOptions[key] === 'boolean') {
                        a11yOptions[key] = parsedOptions[key];
                    }
                });
            }
        }
    } catch (error) {
        console.error('No se pudieron recuperar las preferencias de accesibilidad.', error);
    }

    // Guarda el objeto completo de opciones como JSON en localStorage.
    function saveA11yOptions() {
        try {
            window.localStorage.setItem(a11yKey, JSON.stringify(a11yOptions));
        } catch (error) {
            console.error('No se pudieron guardar las preferencias de accesibilidad.', error);
        }
    }

    // Cambia el texto y el icono del botón según el estado de reproducción del vídeo.
    function setVideoToggleLabel(videoToggle, isPaused) {
        videoToggle.setAttribute('aria-label', isPaused ? 'Reproducir el vídeo' : 'Pausar el vídeo');
        videoToggle.innerHTML = isPaused
            ? '<span aria-hidden="true">▶</span> Reproducir vídeo'
            : '<span aria-hidden="true">Ⅱ</span> Pausar vídeo';
    }

    // Aplica todas las opciones de accesibilidad al documento.
    function applyA11yOptions() {
        // Las clases permiten que las reglas CSS cambien el contraste, los enlaces y el movimiento.
        a11yRoot.classList.toggle('a11y-high-contrast', a11yOptions.contrast);
        a11yRoot.classList.toggle('a11y-links-underlined', a11yOptions.links);
        a11yRoot.classList.toggle('a11y-reduced-motion', a11yOptions.motion);

        // Modifica el tamaño base definido por la etiqueta <html>.
        document.documentElement.style.fontSize = String(a11yOptions.textSize) + '%';

        // Si se activa la opción de movimiento reducido, pausa el vídeo principal.
        const heroVideo = document.querySelector('.hero-video');
        const videoToggle = document.querySelector('[data-video-toggle]');
        if (a11yOptions.motion && heroVideo && videoToggle) {
            heroVideo.pause();
            setVideoToggleLabel(videoToggle, true);
        }

        // Mantiene sincronizados los atributos aria-pressed de los botones.
        const contrastButton = document.querySelector('[data-a11y-contrast]');
        const linksButton = document.querySelector('[data-a11y-links]');
        const motionButton = document.querySelector('[data-a11y-motion]');
        if (contrastButton) contrastButton.setAttribute('aria-pressed', String(a11yOptions.contrast));
        if (linksButton) linksButton.setAttribute('aria-pressed', String(a11yOptions.links));
        if (motionButton) motionButton.setAttribute('aria-pressed', String(a11yOptions.motion));
    }

    // Abre o cierra el panel y mueve el foco a su primera opción al abrirlo.
    function setA11yPanelOpen(isOpen) {
        if (!a11yToggle || !a11yPanel) return;
        a11yToggle.setAttribute('aria-expanded', String(isOpen));
        a11yPanel.hidden = !isOpen;
        if (siteNav) siteNav.classList.toggle('a11y-panel-open', isOpen);
        if (isOpen) {
            const firstOption = a11yPanel.querySelector('[data-a11y-font]');
            if (firstOption) firstOption.focus();
        }
    }

    // Configura el panel solo si ambos elementos existen en la página.
    if (a11yToggle && a11yPanel) {
        a11yToggle.addEventListener('click', function () {
            setA11yPanelOpen(a11yToggle.getAttribute('aria-expanded') !== 'true');
        });

        if (a11yClose) {
            a11yClose.addEventListener('click', function () {
                setA11yPanelOpen(false);
                a11yToggle.focus();
            });
        }

        // Botones para aumentar, disminuir y restablecer el tamaño del texto.
        document.querySelectorAll('[data-a11y-font]').forEach(function (button) {
            button.addEventListener('click', function () {
                const action = button.dataset.a11yFont;
                if (action === 'increase') a11yOptions.textSize = Math.min(200, a11yOptions.textSize + 10);
                if (action === 'decrease') a11yOptions.textSize = Math.max(90, a11yOptions.textSize - 10);
                if (action === 'reset') a11yOptions.textSize = 100;
                applyA11yOptions();
                saveA11yOptions();
            });
        });

        // Los botones binarios alternan entre true y false.
        [
            ['data-a11y-contrast', 'contrast'],
            ['data-a11y-links', 'links'],
            ['data-a11y-motion', 'motion'],
        ].forEach(function (item) {
            const button = document.querySelector('[' + item[0] + ']');
            if (button) {
                button.addEventListener('click', function () {
                    a11yOptions[item[1]] = !a11yOptions[item[1]];
                    applyA11yOptions();
                    saveA11yOptions();
                });
            }
        });

        // Restablece todas las preferencias a sus valores iniciales.
        const resetButton = document.querySelector('[data-a11y-reset]');
        if (resetButton) {
            resetButton.addEventListener('click', function () {
                a11yOptions = { textSize: 100, contrast: false, links: false, motion: false };
                applyA11yOptions();
                saveA11yOptions();
            });
        }
    }

    // Aplica las opciones recuperadas al cargar la página.
    applyA11yOptions();

    // BLOQUE 3: VÍDEO PRINCIPAL
    // Busca el vídeo y su botón. Si no existen, esta página no tiene esa sección.
    const heroVideo = document.querySelector('.hero-video');
    const videoToggle = document.querySelector('[data-video-toggle]');

    // Solo instala el control si ambos elementos están presentes.
    if (heroVideo && videoToggle) {
        // Respeta tanto el ajuste del sistema como la opción manual de accesibilidad.
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches || a11yOptions.motion;

        if (reducedMotion) {
            heroVideo.pause();
            setVideoToggleLabel(videoToggle, true);
        }

        // Alterna entre reproducción y pausa cada vez que se pulsa el botón.
        videoToggle.addEventListener('click', function () {
            if (heroVideo.paused) {
                const playRequest = heroVideo.play();

                // El navegador puede rechazar la reproducción: entonces dejamos el botón en estado pausado.
                if (playRequest && typeof playRequest.catch === 'function') {
                    playRequest.catch(function () {
                        setVideoToggleLabel(videoToggle, true);
                    });
                }
                setVideoToggleLabel(videoToggle, false);
            } else {
                heroVideo.pause();
                setVideoToggleLabel(videoToggle, true);
            }
        });
    }

    // BLOQUE 4: MENÚ RESPONSIVE
    // Elementos del menú principal en dispositivos pequeños.
    const menuButton = document.querySelector('.menu-toggle');
    const menuContent = document.querySelector('#primary-links');

    // Abre o cierra el menú y actualiza su estado para tecnologías de asistencia.
    if (menuButton && menuContent) {
        menuButton.addEventListener('click', function () {
            const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
            menuButton.setAttribute('aria-expanded', String(!isOpen));
            menuContent.classList.toggle('is-open', !isOpen);
            const label = menuButton.querySelector('.sr-only');
            if (label) {
                label.textContent = isOpen ? 'Abrir menú' : 'Cerrar menú';
            }
        });
    }

    // BLOQUE 5: CIERRE MEDIANTE LA TECLA ESCAPE
    // Permite cerrar paneles y devolver el foco a su botón.
    document.addEventListener('keydown', function (event) {
        if (event.key !== 'Escape') return;

        if (a11yToggle && a11yPanel && a11yToggle.getAttribute('aria-expanded') === 'true') {
            setA11yPanelOpen(false);
            a11yToggle.focus();
        }

        if (menuButton && menuContent && menuContent.classList.contains('is-open')) {
            menuButton.setAttribute('aria-expanded', 'false');
            menuContent.classList.remove('is-open');
            menuButton.focus();
        }
    });

    // BLOQUE 6: CONSENTIMIENTO DE COOKIES
    // Busca el banner y define la clave usada para guardar la elección.
    const cookieConsent = document.querySelector('[data-cookie-consent]');
    const consentKey = 'ester-cookie-consent-v1';
    let savedConsent = null;

    // Recupera la elección guardada; si localStorage falla, continúa sin ella.
    try {
        savedConsent = window.localStorage.getItem(consentKey);
    } catch (error) {
        console.error('No se pudo leer la preferencia de cookies del navegador.', error);
    }

    // Añade la decisión a los enlaces internos que llevan al formulario de contacto.
    function updateContactLinks(choice) {
        if (choice !== 'accepted' && choice !== 'rejected') {
            return;
        }

        document.querySelectorAll('a[href]').forEach(function (link) {
            const target = new URL(link.href, window.location.href);
            if (target.origin === window.location.origin && /\/contacto\.php$/i.test(target.pathname)) {
                target.searchParams.set('cookies', choice);
                link.href = target.href;
            }
        });
    }

    // Aplica la decisión recuperada a los enlaces ya existentes.
    updateContactLinks(savedConsent);

    // Configura el banner solo si aparece en la página.
    if (cookieConsent) {
        const configureButton = cookieConsent.querySelector('[data-cookie-configure]');
        const settingsPanel = cookieConsent.querySelector('[data-cookie-settings]');

        // Oculta el banner si el usuario ya tomó una decisión anteriormente.
        cookieConsent.hidden = savedConsent === 'accepted' || savedConsent === 'rejected';

        // Guarda la elección, oculta el banner y actualiza los enlaces.
        function saveCookieChoice(choice) {
            try {
                window.localStorage.setItem(consentKey, choice);
            } catch (error) {
                console.error('No se pudo guardar la preferencia de cookies del navegador.', error);
            }

            updateContactLinks(choice);

            // Si el foco estaba dentro del banner, lo mueve al siguiente elemento útil.
            const focusWasInBanner = cookieConsent.contains(document.activeElement);
            cookieConsent.hidden = true;
            if (focusWasInBanner && cookieConsent.nextElementSibling) {
                const nextSectionLink = cookieConsent.nextElementSibling.querySelector('a, button');
                if (nextSectionLink) nextSectionLink.focus();
            }

            // Comunica el rechazo al servidor del formulario de contacto.
            if (choice === 'rejected') {
                fetch(new URL('paginas/Contacto.php?cookies=rejected', window.location.href), {
                    credentials: 'same-origin',
                }).then(function (response) {
                    if (!response.ok) {
                        console.error('No se pudo actualizar la preferencia de cookies en el formulario de contacto.');
                    }
                }).catch(function (error) {
                    console.error('No se pudo actualizar la preferencia de cookies en el formulario de contacto.', error);
                });
            }
        }

        // Cada botón acepta la decisión correspondiente.
        cookieConsent.querySelectorAll('[data-cookie-accept]').forEach(function (button) {
            button.addEventListener('click', function () {
                saveCookieChoice('accepted');
            });
        });

        cookieConsent.querySelectorAll('[data-cookie-reject]').forEach(function (button) {
            button.addEventListener('click', function () {
                saveCookieChoice('rejected');
            });
        });

        // Muestra u oculta el panel detallado de configuración.
        if (configureButton && settingsPanel) {
            configureButton.addEventListener('click', function () {
                const isExpanded = configureButton.getAttribute('aria-expanded') === 'true';
                configureButton.setAttribute('aria-expanded', String(!isExpanded));
                configureButton.textContent = isExpanded ? 'Configurar cookies' : 'Ocultar configuración';
                settingsPanel.hidden = isExpanded;
            });
        }
    }

    // BLOQUE 7: FILTROS DEL CATÁLOGO
    // Si no hay tarjetas, esta página no contiene el catálogo y finaliza el bloque.
    const cards = Array.from(document.querySelectorAll('[data-book-card]'));
    if (!cards.length) {
        return;
    }

    // Obtiene los controles y elementos usados para modificar la búsqueda.
    const genreFilters = Array.from(document.querySelectorAll('[data-filter-genre]'));
    const ageFilter = document.querySelector('[data-filter-age]');
    const lengthFilter = document.querySelector('[data-filter-length]');
    const publisherFilter = document.querySelector('[data-filter-publisher]');
    const searchFilter = document.querySelector('[data-filter-search]');
    const resultCount = document.querySelector('[data-results-count]');
    const emptyState = document.querySelector('[data-empty-state]');
    const resetButton = document.querySelector('[data-filter-reset]');
    const queryFromUrl = new URLSearchParams(window.location.search).get('buscar');

    // Copia al campo de búsqueda la consulta recibida en la URL.
    if (searchFilter && queryFromUrl) {
        searchFilter.value = queryFromUrl;
    }

    // Convierte a minúsculas y elimina tildes para comparar textos de forma uniforme.
    function normalize(value) {
        return value.trim().toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    }

    // Lee los filtros, evalúa cada tarjeta y actualiza contador y estado vacío.
    function applyFilters() {
        // Reúne los géneros marcados en una lista normalizada.
        const selectedGenres = genreFilters
            .filter(function (filter) { return filter.checked; })
            .map(function (filter) { return normalize(filter.value); });

        // Un valor vacío significa que ese criterio no está activo.
        const age = ageFilter ? ageFilter.value : '';
        const length = lengthFilter ? lengthFilter.value : '';
        const publisher = publisherFilter ? publisherFilter.value : '';
        const query = searchFilter ? normalize(searchFilter.value) : '';
        let visibleCount = 0;

        // Revisa todas las tarjetas del catálogo.
        cards.forEach(function (card) {
            const genres = (card.dataset.genres || '').split('|').map(normalize);

            // Los géneros seleccionados funcionan como una coincidencia entre alternativas.
            const matchesGenre = selectedGenres.length === 0 || selectedGenres.some(function (genre) {
                return genres.includes(genre);
            });

            // Los otros filtros se aplican solo cuando tienen un valor seleccionado.
            const matchesAge = !age || card.dataset.age === age;
            const matchesLength = !length || card.dataset.length === length;
            const matchesPublisher = !publisher || card.dataset.publisher === publisher;

            // Busca el texto dentro de título y géneros.
            const searchableText = normalize((card.dataset.title || '') + ' ' + (card.dataset.genres || ''));
            const matchesQuery = !query || searchableText.includes(query);

            // La tarjeta es visible únicamente si cumple todos los criterios activos.
            const isVisible = matchesGenre && matchesAge && matchesLength && matchesPublisher && matchesQuery;

            card.hidden = !isVisible;
            if (isVisible) {
                visibleCount += 1;
            }
        });

        // Muestra el número de coincidencias y el mensaje vacío cuando corresponde.
        if (resultCount) {
            resultCount.textContent = String(visibleCount);
        }
        if (emptyState) {
            emptyState.hidden = visibleCount > 0;
        }
    }

    // Los géneros recalculan el catálogo al marcarse o desmarcarse.
    genreFilters.forEach(function (filter) {
        filter.addEventListener('change', applyFilters);
    });

    // Los selectores recalculan el catálogo al cambiar su opción.
    [ageFilter, lengthFilter, publisherFilter].forEach(function (filter) {
        if (filter) {
            filter.addEventListener('change', applyFilters);
        }
    });

    // Filtra mientras el usuario escribe en el campo de búsqueda.
    if (searchFilter) {
        searchFilter.addEventListener('input', applyFilters);
    }

    // Restablece todos los controles y muestra otra vez todas las tarjetas.
    if (resetButton) {
        resetButton.addEventListener('click', function () {
            genreFilters.forEach(function (filter) { filter.checked = false; });
            [ageFilter, lengthFilter, publisherFilter].forEach(function (filter) {
                if (filter) {
                    filter.value = '';
                }
            });
            if (searchFilter) {
                searchFilter.value = '';
            }
            applyFilters();
        });
    }

    // Ejecuta el filtrado inicial al terminar de preparar los controles.
    applyFilters();
});