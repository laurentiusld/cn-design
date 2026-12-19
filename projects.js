/**
 * CN Design — Portfolio Renderer, Project Modal & Full-Screen Lightbox
 */
(function () {
    'use strict';

    const WHATSAPP_NUMBER = '40742373923';

    function escapeHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function whatsappUrlForProject(projectTitle) {
        const msg = `Bună ziua! Am văzut proiectul "${projectTitle}" pe cndesign.ro și aș dori să discutăm despre un proiect de design interior.`;
        return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
    }

    const icons = {
        camera: `<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><circle cx="12" cy="13" r="4"></circle></svg>`,
        images: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>`,
        zoom: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 3 21 3 21 9"></polyline><polyline points="9 21 3 21 3 15"></polyline><line x1="21" y1="3" x2="14" y2="10"></line><line x1="3" y1="21" x2="10" y2="14"></line></svg>`,
        arrowRight: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>`,
        chevronLeft: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>`,
        chevronRight: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>`,
        whatsapp: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>`
    };

    function buildGalleryHTML(project) {
        const photos = project.photos || [];
        // Calculate total cells in a 3-column bento grid (portrait = 2 cells, landscape = 1 cell)
        const baseCells = photos.reduce((sum, p) => sum + (p.orientation === 'portrait' ? 2 : 1), 0);
        const makeFirstWide = photos.length >= 4 && photos[0].orientation !== 'portrait' && (baseCells % 3 === 2);

        return photos.map((photo, index) => {
            const classes = ['gallery-item'];
            if (photo.orientation === 'portrait') {
                classes.push('gallery-item--portrait');
            } else if (index === 0 && makeFirstWide) {
                classes.push('gallery-item--wide');
            }

            const imgSrc = photo.thumb || photo.src;
            const caption = photo.caption || '';

            return `
                <div class="${classes.join(' ')}" role="button" tabindex="0"
                     data-project-id="${escapeHtml(project.id)}"
                     data-photo-index="${index}"
                     aria-label="Deschide fotografia ${index + 1} din ${photos.length}: ${escapeHtml(photo.alt || project.title)}">
                    <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(photo.alt || project.title)}" loading="lazy" decoding="async">
                    <div class="gallery-item-overlay">
                        <span class="gallery-zoom-icon" aria-hidden="true">${icons.zoom}</span>
                        ${caption ? `<span class="gallery-item-caption">${escapeHtml(caption)}</span>` : ''}
                    </div>
                </div>
            `;
        }).join('');
    }

    function buildStoryHTML(project, projectIndex) {
        const num = String(projectIndex + 1).padStart(2, '0');
        const paragraphsHTML = (project.paragraphs || []).map((p, idx) =>
            `<p class="${idx === 0 ? 'project-story-lead' : ''}">${escapeHtml(p)}</p>`
        ).join('');

        const highlightsHTML = (project.highlights && project.highlights.length)
            ? `<div class="project-highlights">${project.highlights.map(h => `<span class="project-highlight-chip">${escapeHtml(h)}</span>`).join('')}</div>`
            : '';

        const tagsHTML = (project.tags && project.tags.length)
            ? `<div class="project-tags">${project.tags.map(t => `<span class="project-tag">${escapeHtml(t)}</span>`).join('')}</div>`
            : '';

        const creditHTML = project.photographer
            ? `<div class="project-credit">${icons.camera}<span>Foto: <strong>${escapeHtml(project.photographer)}</strong></span></div>`
            : '';

        return `
            <span class="project-kicker">Proiect ${num} &bull; ${escapeHtml(project.category || 'Design Interior')}</span>
            <h2>${escapeHtml(project.title)}</h2>
            <div class="project-gold-divider"></div>
            <div class="project-story">${paragraphsHTML}</div>
            ${highlightsHTML}
            <div class="project-meta-row">
                ${creditHTML}
                ${tagsHTML}
            </div>
            <div class="project-actions">
                <a href="${whatsappUrlForProject(project.title)}" target="_blank" rel="noopener noreferrer" class="btn">
                    ${icons.whatsapp} Discută despre proiectul tău
                </a>
                <button type="button" class="btn btn-outline js-open-gallery-btn" data-project-id="${escapeHtml(project.id)}">
                    ${icons.images} Vezi galeria (${(project.photos || []).length})
                </button>
            </div>
        `;
    }

    function buildSingleProjectEditorial(project) {
        const photoCount = (project.photos || []).length;
        const coverSrc = project.cover || (project.photos && project.photos[0] ? project.photos[0].src : '');

        return `
            <article class="project-editorial-card" id="${escapeHtml(project.id)}">
                <div class="project-editorial-media" role="button" tabindex="0"
                     data-project-id="${escapeHtml(project.id)}" data-photo-index="0"
                     aria-label="Deschide galeria foto pentru ${escapeHtml(project.title)}">
                    <img src="${escapeHtml(coverSrc)}" alt="${escapeHtml(project.title)}" decoding="async">
                    <div class="project-media-overlay"></div>
                    <span class="project-badge-category">${escapeHtml(project.category || 'Proiect')}</span>
                    <span class="project-badge-count">${icons.images} ${photoCount} fotografii</span>
                </div>
                <div class="project-editorial-body">
                    ${buildStoryHTML(project, 0)}
                </div>
            </article>

            <div class="project-gallery-section" id="galerie-${escapeHtml(project.id)}">
                <div class="project-gallery-header">
                    <div>
                        <h3>Galeria Foto a Proiectului</h3>
                        <p>Explorează fiecare detaliu — apasă pe orice fotografie pentru vizualizare pe tot ecranul.</p>
                    </div>
                    <span class="project-credit">${icons.camera} <span>Credit foto: <strong>${escapeHtml(project.photographer || 'CN Design')}</strong></span></span>
                </div>
                <div class="project-gallery-grid">
                    ${buildGalleryHTML(project)}
                </div>
            </div>

            <div class="projects-coming-note">
                Acesta este primul proiect publicat din portofoliul nostru — în curând vom adăuga și alte amenajări realizate cu grijă pentru clienții CN Design.
            </div>
        `;
    }

    function buildPortfolioGrid(projects) {
        return `
            <div class="portfolio-grid">
                ${projects.map(project => {
                    const photoCount = (project.photos || []).length;
                    const coverSrc = project.coverThumb || project.cover || (project.photos && project.photos[0] ? project.photos[0].src : '');
                    return `
                        <article class="portfolio-card" role="button" tabindex="0"
                                 data-open-project="${escapeHtml(project.id)}"
                                 aria-label="Deschide proiectul ${escapeHtml(project.title)}">
                            <div class="portfolio-card-media">
                                <img src="${escapeHtml(coverSrc)}" alt="${escapeHtml(project.title)}" loading="lazy" decoding="async">
                                <div class="project-media-overlay"></div>
                                <span class="project-badge-category">${escapeHtml(project.category || 'Design Interior')}</span>
                                <span class="project-badge-count">${icons.images} ${photoCount} foto</span>
                            </div>
                            <div class="portfolio-card-body">
                                <h3>${escapeHtml(project.title)}</h3>
                                <p>${escapeHtml(project.excerpt || (project.paragraphs && project.paragraphs[0]) || '')}</p>
                                <div class="portfolio-card-footer">
                                    ${project.photographer ? `<span class="project-credit">${icons.camera} <strong>${escapeHtml(project.photographer)}</strong></span>` : '<span></span>'}
                                    <span class="portfolio-card-link">Vezi proiectul ${icons.arrowRight}</span>
                                </div>
                            </div>
                        </article>
                    `;
                }).join('')}
            </div>
        `;
    }

    document.addEventListener('DOMContentLoaded', () => {
        const projects = Array.isArray(window.PROJECTS_DATA) ? window.PROJECTS_DATA : [];
        const root = document.getElementById('projectsRoot');
        const filterBar = document.getElementById('projectsFilterBar');

        if (!root) return;

        // Build Project Detail Modal & Lightbox overlays once on <body>
        document.body.insertAdjacentHTML('beforeend', `
            <div id="projectDetailModal" class="project-detail-modal" role="dialog" aria-modal="true" aria-label="Detalii proiect">
                <div class="project-detail-dialog">
                    <button type="button" class="project-detail-close" id="projectDetailClose" aria-label="Închide">&times;</button>
                    <div class="project-detail-inner" id="projectDetailContent"></div>
                </div>
            </div>

            <div id="projectLightbox" class="lightbox-overlay" role="dialog" aria-modal="true" aria-label="Galerie foto pe tot ecranul">
                <div class="lightbox-topbar">
                    <div class="lightbox-meta">
                        <span class="lightbox-counter" id="lightboxCounter">1 / 1</span>
                        <span class="lightbox-title" id="lightboxTitle"></span>
                    </div>
                    <button type="button" class="lightbox-close" id="lightboxClose" aria-label="Închide galeria">&times;</button>
                </div>
                <div class="lightbox-stage" id="lightboxStage">
                    <button type="button" class="lightbox-nav lightbox-prev" id="lightboxPrev" aria-label="Fotografia anterioară">${icons.chevronLeft}</button>
                    <div class="lightbox-img-wrap">
                        <img src="" alt="" class="lightbox-img" id="lightboxImg">
                    </div>
                    <button type="button" class="lightbox-nav lightbox-next" id="lightboxNext" aria-label="Fotografia următoare">${icons.chevronRight}</button>
                    <p class="lightbox-caption" id="lightboxCaption"></p>
                </div>
                <div class="lightbox-thumbs" id="lightboxThumbs">
                    <div class="lightbox-thumbs-track" id="lightboxThumbsTrack"></div>
                </div>
            </div>
        `);

        const detailModal = document.getElementById('projectDetailModal');
        const detailContent = document.getElementById('projectDetailContent');
        const detailClose = document.getElementById('projectDetailClose');

        const lightbox = document.getElementById('projectLightbox');
        const lightboxImg = document.getElementById('lightboxImg');
        const lightboxCounter = document.getElementById('lightboxCounter');
        const lightboxTitle = document.getElementById('lightboxTitle');
        const lightboxCaption = document.getElementById('lightboxCaption');
        const lightboxThumbsTrack = document.getElementById('lightboxThumbsTrack');
        const lightboxClose = document.getElementById('lightboxClose');
        const lightboxPrev = document.getElementById('lightboxPrev');
        const lightboxNext = document.getElementById('lightboxNext');
        const lightboxStage = document.getElementById('lightboxStage');

        let activeCategory = 'Toate';
        let lbProject = null;
        let lbIndex = 0;

        function getProjectById(id) {
            return projects.find(p => p.id === id) || null;
        }

        function lockBodyScroll() {
            document.body.style.overflow = 'hidden';
        }

        function unlockBodyScrollIfNoneOpen() {
            if (!lightbox.classList.contains('open') && !detailModal.classList.contains('open')) {
                document.body.style.overflow = '';
            }
        }

        // ---- Lightbox Logic ----
        function renderLightboxPhoto(index) {
            if (!lbProject || !lbProject.photos || !lbProject.photos.length) return;
            const total = lbProject.photos.length;
            lbIndex = ((index % total) + total) % total;
            const photo = lbProject.photos[lbIndex];

            lightboxImg.style.opacity = '0.35';
            const preloader = new Image();
            preloader.onload = () => {
                lightboxImg.src = photo.src;
                lightboxImg.alt = photo.alt || lbProject.title;
                lightboxImg.style.opacity = '1';
            };
            preloader.onerror = () => {
                lightboxImg.src = photo.src;
                lightboxImg.alt = photo.alt || lbProject.title;
                lightboxImg.style.opacity = '1';
            };
            preloader.src = photo.src;

            lightboxCounter.textContent = `${lbIndex + 1} / ${total}`;
            lightboxTitle.textContent = lbProject.title;
            lightboxCaption.textContent = photo.caption || '';

            const thumbs = lightboxThumbsTrack.querySelectorAll('.lightbox-thumb');
            thumbs.forEach((btn, idx) => {
                const isActive = idx === lbIndex;
                btn.classList.toggle('active', isActive);
                if (isActive) {
                    btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
                }
            });

            // Preload adjacent photos for instant navigation
            const nextPhoto = lbProject.photos[(lbIndex + 1) % total];
            const prevPhoto = lbProject.photos[(lbIndex - 1 + total) % total];
            if (nextPhoto) { const img = new Image(); img.src = nextPhoto.src; }
            if (prevPhoto) { const img = new Image(); img.src = prevPhoto.src; }
        }

        function openLightbox(projectId, startIndex) {
            const project = getProjectById(projectId);
            if (!project || !project.photos || !project.photos.length) return;

            lbProject = project;
            lightboxThumbsTrack.innerHTML = project.photos.map((photo, idx) => `
                <button type="button" class="lightbox-thumb" data-thumb-index="${idx}" aria-label="Fotografia ${idx + 1}">
                    <img src="${escapeHtml(photo.thumb || photo.src)}" alt="" loading="lazy">
                </button>
            `).join('');

            lightbox.classList.add('open');
            lockBodyScroll();
            renderLightboxPhoto(startIndex || 0);
        }

        function closeLightbox() {
            lightbox.classList.remove('open');
            unlockBodyScrollIfNoneOpen();
        }

        lightboxClose.addEventListener('click', closeLightbox);
        lightboxPrev.addEventListener('click', () => renderLightboxPhoto(lbIndex - 1));
        lightboxNext.addEventListener('click', () => renderLightboxPhoto(lbIndex + 1));

        lightboxThumbsTrack.addEventListener('click', (e) => {
            const btn = e.target.closest('.lightbox-thumb');
            if (btn) {
                renderLightboxPhoto(parseInt(btn.dataset.thumbIndex, 10) || 0);
            }
        });

        lightboxStage.addEventListener('click', (e) => {
            if (e.target === lightboxStage || e.target.classList.contains('lightbox-img-wrap')) {
                closeLightbox();
            }
        });

        // Touch swipe support inside Lightbox
        let touchStartX = 0;
        let touchStartY = 0;
        lightboxStage.addEventListener('touchstart', (e) => {
            if (e.touches.length === 1) {
                touchStartX = e.touches[0].clientX;
                touchStartY = e.touches[0].clientY;
            }
        }, { passive: true });

        lightboxStage.addEventListener('touchend', (e) => {
            if (!touchStartX || e.changedTouches.length !== 1) return;
            const dx = e.changedTouches[0].clientX - touchStartX;
            const dy = e.changedTouches[0].clientY - touchStartY;
            if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
                renderLightboxPhoto(dx < 0 ? lbIndex + 1 : lbIndex - 1);
            }
            touchStartX = 0;
            touchStartY = 0;
        }, { passive: true });

        // ---- Project Detail Modal Logic (used for multi-project portfolio) ----
        function openProjectModal(projectId) {
            const idx = projects.findIndex(p => p.id === projectId);
            if (idx === -1) return;
            const project = projects[idx];

            detailContent.innerHTML = `
                <div style="margin-bottom: 2.5rem;">
                    ${buildStoryHTML(project, idx)}
                </div>
                <div class="project-gallery-header">
                    <div>
                        <h3>Galeria Foto (${(project.photos || []).length})</h3>
                        <p>Apasă pe orice fotografie pentru vizualizare pe tot ecranul.</p>
                    </div>
                </div>
                <div class="project-gallery-grid">
                    ${buildGalleryHTML(project)}
                </div>
            `;

            detailModal.classList.add('open');
            detailModal.scrollTop = 0;
            lockBodyScroll();

            if (history.replaceState) {
                history.replaceState(null, '', `#${project.id}`);
            }
        }

        function closeProjectModal() {
            detailModal.classList.remove('open');
            unlockBodyScrollIfNoneOpen();
            if (history.replaceState && window.location.hash) {
                history.replaceState(null, '', window.location.pathname + window.location.search);
            }
        }

        detailClose.addEventListener('click', closeProjectModal);
        detailModal.addEventListener('click', (e) => {
            if (e.target === detailModal) closeProjectModal();
        });

        // Keyboard controls for Lightbox & Detail Modal
        document.addEventListener('keydown', (e) => {
            if (lightbox.classList.contains('open')) {
                if (e.key === 'Escape') closeLightbox();
                else if (e.key === 'ArrowRight') renderLightboxPhoto(lbIndex + 1);
                else if (e.key === 'ArrowLeft') renderLightboxPhoto(lbIndex - 1);
            } else if (detailModal.classList.contains('open')) {
                if (e.key === 'Escape') closeProjectModal();
            }
        });

        // ---- Delegated Click & Keyboard Activation ----
        function handleTrigger(el) {
            if (!el) return;
            const photoTrigger = el.closest('[data-photo-index]');
            if (photoTrigger) {
                openLightbox(photoTrigger.dataset.projectId, parseInt(photoTrigger.dataset.photoIndex, 10) || 0);
                return;
            }
            const galleryBtn = el.closest('.js-open-gallery-btn');
            if (galleryBtn) {
                openLightbox(galleryBtn.dataset.projectId, 0);
                return;
            }
            const cardTrigger = el.closest('[data-open-project]');
            if (cardTrigger) {
                openProjectModal(cardTrigger.dataset.openProject);
            }
        }

        document.addEventListener('click', (e) => handleTrigger(e.target));
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                const target = e.target;
                if (target && (target.matches('[data-photo-index]') || target.matches('[data-open-project]'))) {
                    e.preventDefault();
                    handleTrigger(target);
                }
            }
        });

        // ---- Render Page & Categories ----
        function renderProjects() {
            if (projects.length === 0) {
                root.innerHTML = `<p style="text-align:center;color:#aaa;">Proiectele noastre vor fi disponibile în curând.</p>`;
                return;
            }

            // Single-project editorial mode
            if (projects.length === 1) {
                if (filterBar) filterBar.classList.add('hidden');
                root.innerHTML = buildSingleProjectEditorial(projects[0]);
                return;
            }

            // Multi-project filterable portfolio mode
            const categories = ['Toate', ...Array.from(new Set(projects.map(p => p.category).filter(Boolean)))];
            if (filterBar) {
                if (categories.length > 2) {
                    filterBar.classList.remove('hidden');
                    filterBar.innerHTML = categories.map(cat => `
                        <button type="button" class="project-filter-btn ${cat === activeCategory ? 'active' : ''}" data-category="${escapeHtml(cat)}">
                            ${escapeHtml(cat)}
                        </button>
                    `).join('');
                } else {
                    filterBar.classList.add('hidden');
                }
            }

            const visible = activeCategory === 'Toate'
                ? projects
                : projects.filter(p => p.category === activeCategory);

            root.innerHTML = buildPortfolioGrid(visible);
        }

        if (filterBar) {
            filterBar.addEventListener('click', (e) => {
                const btn = e.target.closest('.project-filter-btn');
                if (!btn) return;
                activeCategory = btn.dataset.category || 'Toate';
                renderProjects();
            });
        }

        renderProjects();

        // Support deep linking like proiectele-noastre.html#bucatarie-eleganta-crem
        if (window.location.hash && projects.length > 1) {
            const targetId = window.location.hash.slice(1);
            if (getProjectById(targetId)) {
                openProjectModal(targetId);
            }
        }
    });
})();
