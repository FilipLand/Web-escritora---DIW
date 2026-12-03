// Muestra el libro mientras se terminan de cargar los recursos de la página.
(function () {
    const pageLoader = document.querySelector('[data-page-loader]');
    if (!pageLoader || document.readyState === 'complete') {
        return;
    }

    const startedAt = Date.now();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const minimumVisibleTime = reducedMotion ? 180 : 420;
    let hideRequested = false;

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

    pageLoader.hidden = false;
    document.body.setAttribute('aria-busy', 'true');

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

    const imagesReady = Array.from(document.images)
        .filter(function (image) { return image.loading !== 'lazy'; })
        .map(waitForImage);

    Promise.all(imagesReady).then(hidePageLoader, function (error) {
        console.error('No se pudieron comprobar todos los recursos visuales.', error);
        hidePageLoader();
    });

    window.addEventListener('load', hidePageLoader, { once: true });
    window.addEventListener('pageshow', hidePageLoader, { once: true });
    window.setTimeout(hidePageLoader, 6000);
}());

document.addEventListener('DOMContentLoaded', function () {
    const a11yToggle = document.querySelector('[data-a11y-toggle]');
    const a11yPanel = document.querySelector('[data-a11y-panel]');
    const siteNav = a11yToggle ? a11yToggle.closest('.site-nav') : null;
    const a11yKey = 'ester-accessibility-v1';
    const a11yRoot = document.body;

    let a11yOptions = {
        textSize: 100,
        contrast: false,
        links: false,
        motion: false,
    };

    try {
        const savedOptions = window.localStorage.getItem(a11yKey);
        if (savedOptions) {
            const parsedOptions = JSON.parse(savedOptions);
            if (parsedOptions && typeof parsedOptions === 'object' && !Array.isArray(parsedOptions)) {
                if (Number.isFinite(parsedOptions.textSize)) {
                    a11yOptions.textSize = Math.min(200, Math.max(90, parsedOptions.textSize));
                }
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

    function saveA11yOptions() {
        try {
            window.localStorage.setItem(a11yKey, JSON.stringify(a11yOptions));
        } catch (error) {
            console.error('No se pudieron guardar las preferencias de accesibilidad.', error);
        }
    }

    function setVideoToggleLabel(videoToggle, isPaused) {
        videoToggle.setAttribute('aria-label', isPaused ? 'Reproducir el vídeo' : 'Pausar el vídeo');
        videoToggle.innerHTML = isPaused
            ? '<span aria-hidden="true">▶</span> Reproducir vídeo'
            : '<span aria-hidden="true">Ⅱ</span> Pausar vídeo';
    }

    function applyA11yOptions() {
        a11yRoot.classList.toggle('a11y-high-contrast', a11yOptions.contrast);
        a11yRoot.classList.toggle('a11y-links-underlined', a11yOptions.links);
        a11yRoot.classList.toggle('a11y-reduced-motion', a11yOptions.motion);
        document.documentElement.style.fontSize = String(a11yOptions.textSize) + '%';

        const heroVideo = document.querySelector('.hero-video');
        const videoToggle = document.querySelector('[data-video-toggle]');
        if (a11yOptions.motion && heroVideo && videoToggle) {
            heroVideo.pause();
            setVideoToggleLabel(videoToggle, true);
        }

        const contrastButton = document.querySelector('[data-a11y-contrast]');
        const linksButton = document.querySelector('[data-a11y-links]');
        const motionButton = document.querySelector('[data-a11y-motion]');
        if (contrastButton) contrastButton.setAttribute('aria-pressed', String(a11yOptions.contrast));
        if (linksButton) linksButton.setAttribute('aria-pressed', String(a11yOptions.links));
        if (motionButton) motionButton.setAttribute('aria-pressed', String(a11yOptions.motion));
    }

    function setA11yPanelOpen(isOpen) {
        if (!a11yToggle || !a11yPanel) return;
        a11yToggle.setAttribute('aria-expanded', String(isOpen));
        a11yPanel.hidden = !isOpen;
        if (siteNav) siteNav.classList.toggle('a11y-panel-open', isOpen);
        if (isOpen) {
            const firstOption = a11yPanel.querySelector('button');
            if (firstOption) firstOption.focus();
        }
    }

    if (a11yToggle && a11yPanel) {
        a11yToggle.addEventListener('click', function () {
            setA11yPanelOpen(a11yToggle.getAttribute('aria-expanded') !== 'true');
        });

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

        const resetButton = document.querySelector('[data-a11y-reset]');
        if (resetButton) {
            resetButton.addEventListener('click', function () {
                a11yOptions = { textSize: 100, contrast: false, links: false, motion: false };
                applyA11yOptions();
                saveA11yOptions();
            });
        }
    }

    applyA11yOptions();

    // Inicializa los controles solo cuando el documento y sus elementos ya están disponibles.
    const heroVideo = document.querySelector('.hero-video');
    const videoToggle = document.querySelector('[data-video-toggle]');

    // El banner y su botón solo existen en la página de inicio.
    if (heroVideo && videoToggle) {
        // Respeta la preferencia del sistema para reducir el movimiento y pausa el vídeo.
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches || a11yOptions.motion;

        if (reducedMotion) {
            heroVideo.pause();
            setVideoToggleLabel(videoToggle, true);
        }

        // Permite pausar o reanudar el vídeo y restaura la etiqueta si el navegador no puede reproducirlo.
        videoToggle.addEventListener('click', function () {
            if (heroVideo.paused) {
                const playRequest = heroVideo.play();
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

    const menuButton = document.querySelector('.menu-toggle');
    const menuContent = document.querySelector('#primary-links');

    // En pantallas pequeñas, abre o cierra el menú y actualiza su estado para tecnologías de asistencia.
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

    const cookieConsent = document.querySelector('[data-cookie-consent]');
    const consentKey = 'ester-cookie-consent-v1';
    let savedConsent = null;

    try {
        savedConsent = window.localStorage.getItem(consentKey);
    } catch (error) {
        console.error('No se pudo leer la preferencia de cookies del navegador.', error);
    }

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

    updateContactLinks(savedConsent);

    if (cookieConsent) {
        const configureButton = cookieConsent.querySelector('[data-cookie-configure]');
        const settingsPanel = cookieConsent.querySelector('[data-cookie-settings]');
        cookieConsent.hidden = savedConsent === 'accepted' || savedConsent === 'rejected';

        function saveCookieChoice(choice) {
            try {
                window.localStorage.setItem(consentKey, choice);
            } catch (error) {
                console.error('No se pudo guardar la preferencia de cookies del navegador.', error);
            }

            updateContactLinks(choice);
            const focusWasInBanner = cookieConsent.contains(document.activeElement);
            cookieConsent.hidden = true;
            if (focusWasInBanner && cookieConsent.nextElementSibling) {
                const nextSectionLink = cookieConsent.nextElementSibling.querySelector('a, button');
                if (nextSectionLink) nextSectionLink.focus();
            }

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

        if (configureButton && settingsPanel) {
            configureButton.addEventListener('click', function () {
                const isExpanded = configureButton.getAttribute('aria-expanded') === 'true';
                configureButton.setAttribute('aria-expanded', String(!isExpanded));
                configureButton.textContent = isExpanded ? 'Configurar cookies' : 'Ocultar configuración';
                settingsPanel.hidden = isExpanded;
            });
        }
    }

    // Si no hay tarjetas, esta página no tiene catálogo y no necesita configurar los filtros.
    const cards = Array.from(document.querySelectorAll('[data-book-card]'));
    if (!cards.length) {
        return;
    }

    const genreFilters = Array.from(document.querySelectorAll('[data-filter-genre]'));
    const ageFilter = document.querySelector('[data-filter-age]');
    const lengthFilter = document.querySelector('[data-filter-length]');
    const publisherFilter = document.querySelector('[data-filter-publisher]');
    const searchFilter = document.querySelector('[data-filter-search]');
    const resultCount = document.querySelector('[data-results-count]');
    const emptyState = document.querySelector('[data-empty-state]');
    const resetButton = document.querySelector('[data-filter-reset]');
    const queryFromUrl = new URLSearchParams(window.location.search).get('buscar');

    // Recupera la consulta enviada desde el buscador de la navegación.
    if (searchFilter && queryFromUrl) {
        searchFilter.value = queryFromUrl;
    }

    // Normaliza mayúsculas y tildes para que la búsqueda no dependa de ellas.
    function normalize(value) {
        return value.trim().toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    }

    // Combina todos los criterios, oculta las fichas que no coinciden y actualiza el contador.
    function applyFilters() {
        const selectedGenres = genreFilters
            .filter(function (filter) { return filter.checked; })
            .map(function (filter) { return normalize(filter.value); });
        const age = ageFilter ? ageFilter.value : '';
        const length = lengthFilter ? lengthFilter.value : '';
        const publisher = publisherFilter ? publisherFilter.value : '';
        const query = searchFilter ? normalize(searchFilter.value) : '';
        let visibleCount = 0;

        cards.forEach(function (card) {
            const genres = (card.dataset.genres || '').split('|').map(normalize);
            const matchesGenre = selectedGenres.length === 0 || selectedGenres.some(function (genre) {
                return genres.includes(genre);
            });
            const matchesAge = !age || card.dataset.age === age;
            const matchesLength = !length || card.dataset.length === length;
            const matchesPublisher = !publisher || card.dataset.publisher === publisher;
            const searchableText = normalize((card.dataset.title || '') + ' ' + (card.dataset.genres || ''));
            const matchesQuery = !query || searchableText.includes(query);
            const isVisible = matchesGenre && matchesAge && matchesLength && matchesPublisher && matchesQuery;

            card.hidden = !isVisible;
            if (isVisible) {
                visibleCount += 1;
            }
        });

        // Refleja el total visible y muestra un mensaje si no hay coincidencias.
        if (resultCount) {
            resultCount.textContent = String(visibleCount);
        }
        if (emptyState) {
            emptyState.hidden = visibleCount > 0;
        }
    }

    // Reaplica el filtrado al cambiar cualquier criterio de selección o texto.
    genreFilters.forEach(function (filter) {
        filter.addEventListener('change', applyFilters);
    });

    [ageFilter, lengthFilter, publisherFilter].forEach(function (filter) {
        if (filter) {
            filter.addEventListener('change', applyFilters);
        }
    });

    if (searchFilter) {
        searchFilter.addEventListener('input', applyFilters);
    }

    // Restablece todos los criterios y vuelve a mostrar los resultados completos.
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

    // Aplica los filtros iniciales, incluida una búsqueda recibida por URL.
    applyFilters();
});