let currentIndex = 1;
let autoPlayInterval = null;

document.addEventListener('DOMContentLoaded', () => {
    // 1. Lenis Smooth Scroll
    if (typeof Lenis !== 'undefined') {
        const lenis = new Lenis({
            duration: 1.2,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            smoothWheel: true
        });

        function raf(time) {
            lenis.raf(time);
            requestAnimationFrame(raf);
        }
        requestAnimationFrame(raf);
    }

    // 2. Inicializar y comprobar tamaño de ventana para el carrusel
    checkWindowSize();

    // Adaptación dinámica al cambiar de tamaño la pantalla
    window.addEventListener('resize', checkWindowSize);

    // 3. GSAP Fade Up & Load Animations
    if (typeof gsap !== 'undefined') {
        gsap.from('.Gsap-Text-Load', {
            duration: 1.2,
            y: 30,
            opacity: 0,
            stagger: 0.15,
            ease: 'power3.out'
        });

        if (typeof ScrollTrigger !== 'undefined') {
            gsap.registerPlugin(ScrollTrigger);

            gsap.utils.toArray('.fade-up').forEach((el) => {
                gsap.to(el, {
                    scrollTrigger: {
                        trigger: el,
                        start: 'top 85%',
                        toggleActions: 'play none none none'
                    },
                    opacity: 1,
                    y: 0,
                    duration: 0.8,
                    ease: 'power2.out'
                });
            });
        }
    } else {
        // Fallback en caso de que GSAP no esté presente
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        }, { threshold: 0.1 });

        document.querySelectorAll('.fade-up').forEach(el => observer.observe(el));
    }
});

/* ==========================================
   LÓGICA DEL CARRUSEL (ADAPTATIVA MÓVIL/DESKTOP)
   ========================================== */

function checkWindowSize() {
    const track = document.getElementById('carouselTrack');
    
    if (window.innerWidth <= 480) {
        // En móviles <= 480px se detiene la lógica JS
        stopAutoPlay();
        if (track) {
            // Se elimina el transform inline para dar prioridad a la animación CSS (@keyframes)
            track.style.removeProperty('transform');
        }
    } else {
        // En escritorio y tablets funciona el carrusel interactivo por JS
        initCarousel();
    }
}

function initCarousel() {
    const track = document.getElementById('carouselTrack');
    const wrapper = document.getElementById('heroCarouselWrapper');
    if (!track || !wrapper) return;

    updateCarousel();
    startAutoPlay();
}

window.moveCarousel = function (direction) {
    if (window.innerWidth <= 480) return;
    const slides = document.querySelectorAll('.carousel-slide:not(.mobile-clone)');
    if (!slides.length) return;

    currentIndex += direction;

    if (currentIndex < 0) {
        currentIndex = slides.length - 1;
    } else if (currentIndex >= slides.length) {
        currentIndex = 0;
    }

    updateCarousel();
};

function updateCarousel() {
    if (window.innerWidth <= 480) return;
    const track = document.getElementById('carouselTrack');
    const slides = document.querySelectorAll('.carousel-slide:not(.mobile-clone)');
    if (!track || !slides.length) return;

    slides.forEach((slide, idx) => {
        if (idx === currentIndex) {
            slide.classList.add('active-slide');
        } else {
            slide.classList.remove('active-slide');
        }
    });

    const activeSlide = slides[currentIndex];
    const wrapper = document.getElementById('heroCarouselWrapper');
    const wrapperWidth = wrapper.offsetWidth;
    const slideOffsetLeft = activeSlide.offsetLeft;
    const slideWidth = activeSlide.offsetWidth;

    const targetPosition = slideOffsetLeft - (wrapperWidth / 2) + (slideWidth / 2);
    track.style.transform = `translateX(-${targetPosition}px)`;
}

function startAutoPlay() {
    if (window.innerWidth <= 480) return;
    stopAutoPlay();
    autoPlayInterval = setInterval(() => {
        window.moveCarousel(1);
    }, 4000);
}

function stopAutoPlay() {
    if (autoPlayInterval) {
        clearInterval(autoPlayInterval);
        autoPlayInterval = null;
    }
}

/* ==========================================
   MENÚ MÓVIL (HAMBURGER)
   ========================================== */

window.toggleMobileMenu = function (event) {
    if (event) event.stopPropagation();

    const btn = document.getElementById('hamburgerBtn');
    const menu = document.getElementById('mobileMenu');

    if (!btn || !menu) return;

    const isOpen = menu.classList.contains('active');

    if (isOpen) {
        window.closeMobileMenu();
    } else {
        btn.classList.add('active');
        menu.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
};

window.closeMobileMenu = function () {
    const btn = document.getElementById('hamburgerBtn');
    const menu = document.getElementById('mobileMenu');

    if (btn) btn.classList.remove('active');
    if (menu) menu.classList.remove('active');
    document.body.style.overflow = '';
};

/* ==========================================
   LOADER
   ========================================== */

document.addEventListener('DOMContentLoaded', () => {
    const preloader = document.getElementById('preloader-overlay');

    if (preloader) {
        document.body.style.overflow = 'hidden';

        setTimeout(() => {
            preloader.classList.add('fade-out');
            document.body.style.overflow = ''; 

            setTimeout(() => {
                preloader.remove();
            }, 1000);
        }, 8000); 
    }
});

document.addEventListener('DOMContentLoaded', () => {
    // 1. Diccionario de los 14 alérgenos oficiales con iconos SVG minimalistas de trazo fino
    const ALLERGENS = {
        'gluten': {
            label: 'Gluten',
            svg: '<svg viewBox="0 0 24 24"><path d="M12 2v20M8 6l4 4 4-4M8 11l4 4 4-4M8 16l4 4 4-4"/></svg>'
        },
        'crustaceos': {
            label: 'Crustáceos',
            svg: '<svg viewBox="0 0 24 24"><path d="M17 7c2 0 4 2 4 4s-2 4-4 4H9c-3 0-5-2-5-4s2-4 5-4h8z"/><path d="M7 7L4 4M7 15l-3 3M11 7v8M15 7v8"/></svg>'
        },
        'huevo': {
            label: 'Huevo',
            svg: '<svg viewBox="0 0 24 24"><path d="M12 3C8.5 3 6 8.5 6 13.5a6 6 0 0 0 12 0C18 8.5 15.5 3 12 3z"/></svg>'
        },
        'pescado': {
            label: 'Pescado',
            svg: '<svg viewBox="0 0 24 24"><path d="M2 12s4-6 11-6c4 0 7 3 9 6-2 3-5 6-9 6-7 0-11-6-11-6z"/><path d="M2 12l-1-3m1 3l-1 3"/><circle cx="16.5" cy="11" r="1"/></svg>'
        },
        'cacahuetes': {
            label: 'Cacahuetes',
            svg: '<svg viewBox="0 0 24 24"><path d="M14.5 4.5a3.5 3.5 0 0 0-5 0c-1.2 1.2-1.2 3 0 4.2.8.8.8 2.2 0 3-1.5 1.5-1.5 4 0 5.5a3.9 3.9 0 0 0 5.5 0c1.5-1.5 1.5-4 0-5.5-.8-.8-.8-2.2 0-3 1.2-1.2 1.2-3-.5-4.2z"/></svg>'
        },
        'soja': {
            label: 'Soja',
            svg: '<svg viewBox="0 0 24 24"><path d="M5 19C5 11 11 5 19 5c0 8-6 14-14 14z"/><circle cx="10" cy="14" r="1.3"/><circle cx="14" cy="10" r="1.3"/></svg>'
        },
        'lacteos': {
            label: 'Lácteos',
            svg: '<svg viewBox="0 0 24 24"><path d="M9 3h6v3l2 3v11a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V9l2-3V3z"/><path d="M7 13h10"/></svg>'
        },
        'frutos-cascara': {
            label: 'Frutos de cáscara',
            svg: '<svg viewBox="0 0 24 24"><path d="M12 4c-4.5 0-8 3.5-8 8 0 3.5 2.5 6.5 6 7.5V21h4v-1.5c3.5-1 6-4 6-7.5 0-4.5-3.5-8-8-8z"/><path d="M12 4v15"/></svg>'
        },
        'apio': {
            label: 'Apio',
            svg: '<svg viewBox="0 0 24 24"><path d="M12 21V8M9 21l-1-9M15 21l1-9M12 8c-2-3-5-3-5 0M12 8c2-3 5-3 5 0M12 8c-1-4 1-5 0-5"/></svg>'
        },
        'mostaza': {
            label: 'Mostaza',
            svg: '<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="6"/><circle cx="12" cy="13" r="2"/><path d="M12 4v3"/></svg>'
        },
        'sesamo': {
            label: 'Sésamo',
            svg: '<svg viewBox="0 0 24 24"><ellipse cx="12" cy="7" rx="2" ry="3"/><ellipse cx="8" cy="14" rx="2" ry="3" transform="rotate(-25 8 14)"/><ellipse cx="16" cy="14" rx="2" ry="3" transform="rotate(25 16 14)"/></svg>'
        },
        'sulfitos': {
            label: 'Sulfitos',
            svg: '<svg viewBox="0 0 24 24"><path d="M8 3h8l-1 7a3 3 0 0 1-6 0L8 3z"/><path d="M12 13v7M8 20h8"/></svg>'
        },
        'altramuces': {
            label: 'Altramuces',
            svg: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7"/><path d="M12 8a4 4 0 0 1 0 8"/></svg>'
        },
        'moluscos': {
            label: 'Moluscos',
            svg: '<svg viewBox="0 0 24 24"><path d="M4 15c0-5 3.5-9 8-9s8 4 8 9l-3 4H7l-3-4z"/><path d="M12 6v13M8 8l2 11M16 8l-2 11"/></svg>'
        }
    };

    // 2. Renderizar los iconos de alérgenos en cada plato a partir de data-allergens
    document.querySelectorAll('.wdg-dish-item').forEach(dish => {
        const container = dish.querySelector('.wdg-dish-allergens');
        const list = (dish.dataset.allergens || '').split(',').map(s => s.trim()).filter(Boolean);

        list.forEach(key => {
            if (ALLERGENS[key]) {
                const badge = document.createElement('span');
                badge.className = 'wdg-allergen-badge';
                badge.setAttribute('data-label', ALLERGENS[key].label);
                badge.setAttribute('title', ALLERGENS[key].label);
                badge.innerHTML = ALLERGENS[key].svg;
                container.appendChild(badge);
            }
        });
    });

    // 3. Renderizar la leyenda inferior automáticamente
    const legendGrid = document.getElementById('wdgLegendGrid');
    if (legendGrid) {
        Object.values(ALLERGENS).forEach(item => {
            const div = document.createElement('div');
            div.className = 'wdg-legend-item';
            div.innerHTML = `<span class="wdg-legend-icon">${item.svg}</span><span>${item.label}</span>`;
            legendGrid.appendChild(div);
        });
    }

    // 4. Control de apertura y cierre conectado a tu enlace href="#about-menu"
    const modalOverlay = document.getElementById('about-menu');
    const triggerLinks = document.querySelectorAll('a[href="#about-menu"]');
    const closeBtn = modalOverlay?.querySelector('.wdg-menu-close');

    const openMenuModal = (e) => {
        if (e) e.preventDefault();
        modalOverlay.classList.add('is-open');
        modalOverlay.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    };

    const closeMenuModal = () => {
        modalOverlay.classList.remove('is-open');
        modalOverlay.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    };

    triggerLinks.forEach(link => link.addEventListener('click', openMenuModal));
    closeBtn?.addEventListener('click', closeMenuModal);

    modalOverlay?.addEventListener('click', (e) => {
        if (e.target === modalOverlay) closeMenuModal();
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modalOverlay?.classList.contains('is-open')) {
            closeMenuModal();
        }
    });

    // 5. Lógica del filtro interactivo de alérgenos
    const activeAllergens = new Set();
    const filterPills = document.querySelectorAll('.wdg-pill[data-allergen]');
    const clearBtn = document.getElementById('wdgClearFilter');
    const dishes = document.querySelectorAll('.wdg-dish-item');

    const updateFilterState = () => {
        clearBtn.hidden = activeAllergens.size === 0;

        dishes.forEach(dish => {
            if (activeAllergens.size === 0) {
                dish.classList.remove('is-dimmed', 'is-alert');
                return;
            }
            const dishAllergens = (dish.dataset.allergens || '').split(',').map(s => s.trim());
            const hasConflict = [...activeAllergens].some(a => dishAllergens.includes(a));

            dish.classList.toggle('is-alert', hasConflict);
            dish.classList.toggle('is-dimmed', !hasConflict);
        });
    };

    filterPills.forEach(pill => {
        pill.addEventListener('click', () => {
            const key = pill.dataset.allergen;
            if (activeAllergens.has(key)) {
                activeAllergens.delete(key);
                pill.classList.remove('is-active');
            } else {
                activeAllergens.add(key);
                pill.classList.add('is-active');
            }
            updateFilterState();
        });
    });

    clearBtn?.addEventListener('click', () => {
        activeAllergens.clear();
        filterPills.forEach(p => p.classList.remove('is-active'));
        updateFilterState();
    });
});

// Boton apertura del vídeo a pantalla completa
document.addEventListener('click', async (e) => {
    const btn = e.target.closest('#openVideoFullscreen');
    if (!btn) return;

    const frame = btn.closest('.video-frame');
    const video = document.getElementById('weddingHeroVideo') || frame?.querySelector('video');
    if (!video) return;

    video.muted = false;
    video.volume = 1;
    video.controls = true;
    video.currentTime = 0;

    try {
        if (video.requestFullscreen) {
            await video.requestFullscreen();
        } else if (video.webkitRequestFullscreen) {
            video.webkitRequestFullscreen();
        } else if (video.webkitEnterFullscreen) {
            video.webkitEnterFullscreen();
        }
    } catch (err) {
        // Si el navegador bloquea pantalla completa, mantiene controles y audio activos
    }

    try {
        await video.play();
    } catch (err) {
        // Ignorado si el navegador bloquea la reproducción
    }
});

const handleFullscreenExit = () => {
    const video = document.getElementById('weddingHeroVideo');
    if (!video) return;

    const isFullscreen = Boolean(
        document.fullscreenElement ||
        document.webkitFullscreenElement ||
        video.webkitDisplayingFullscreen
    );

    if (!isFullscreen) {
        video.controls = false;
        video.muted = true;
    }
};

document.addEventListener('fullscreenchange', handleFullscreenExit);
document.addEventListener('webkitfullscreenchange', handleFullscreenExit);
document.addEventListener('webkitendfullscreen', handleFullscreenExit, true);