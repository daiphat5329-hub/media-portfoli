document.addEventListener('DOMContentLoaded', () => {
    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            document.querySelector(this.getAttribute('href')).scrollIntoView({
                behavior: 'smooth'
            });
        });
    });

    // Navbar scroll effect
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.style.background = 'rgba(5, 5, 5, 0.95)';
        } else {
            navbar.style.background = 'rgba(5, 5, 5, 0.8)';
        }
    });

    // Fetch projects from Decap CMS JSON
    fetch('data/projects.json')
        .then(response => response.json())
        .then(data => {
            const grid = document.getElementById('portfolio-grid');
            if (!grid || !data.items) return;
            
            grid.innerHTML = ''; // clear loading state
            
            data.items.forEach(project => {
                const linkAttr = project.link ? `data-link="${project.link}"` : '';
                const videoAttr = project.videoId ? `data-video-id="${project.videoId}"` : '';
                const vfxClass = project.isVFX ? 'vfx-card' : '';
                
                let innerHTML = '';
                
                if (project.isVFX) {
                    innerHTML = `
                        <div class="vfx-slider">
                            <div class="vfx-image after-image" style="background-image: url('${project.vfxAfter}')">
                                <span class="vfx-label label-after">FINAL</span>
                            </div>
                            <div class="vfx-image before-image" style="background-image: url('${project.vfxBefore}')">
                                <span class="vfx-label label-before">RAW</span>
                            </div>
                            <input type="range" min="0" max="100" value="50" class="vfx-range">
                            <div class="slider-handle"></div>
                        </div>
                        <div class="card-info">
                            <h3>${project.title}</h3>
                            <p>${project.type} (Click để xem chi tiết)</p>
                        </div>
                    `;
                } else {
                    innerHTML = `
                        <div class="card-image" style="background-image: url('${project.thumbnail}')">
                            ${project.videoId ? '<div class="play-icon">▶</div>' : ''}
                        </div>
                        <div class="card-info">
                            <h3>${project.title}</h3>
                            <p>${project.type}</p>
                        </div>
                    `;
                }

                const cardHTML = `
                    <div class="portfolio-card mix ${project.category} ${vfxClass}" ${videoAttr} ${linkAttr}>
                        ${innerHTML}
                    </div>
                `;
                
                grid.insertAdjacentHTML('beforeend', cardHTML);
            });
            
            // After rendering, initialize all logic
            initPortfolioLogic();
        })
        .catch(err => {
            console.error("Lỗi khi tải dữ liệu dự án:", err);
            const grid = document.getElementById('portfolio-grid');
            if(grid) grid.innerHTML = '<p style="color: white; padding: 20px;">Đang tải dự án hoặc cấu hình bị lỗi...</p>';
        });

    function initPortfolioLogic() {
        // Portfolio Filtering
        const filterBtns = document.querySelectorAll('.filter-btn');
        const mixCards = document.querySelectorAll('.portfolio-card.mix');

        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                const filterValue = btn.getAttribute('data-filter');

                mixCards.forEach(card => {
                    if (filterValue === 'all' || card.classList.contains(filterValue)) {
                        card.classList.remove('hide');
                        card.style.opacity = '1';
                        card.style.transform = 'translateY(0)';
                    } else {
                        card.classList.add('hide');
                    }
                });
            });
        });

        // VFX Slider Logic
        const vfxSliders = document.querySelectorAll('.vfx-slider');
        vfxSliders.forEach(slider => {
            const range = slider.querySelector('.vfx-range');
            const beforeImage = slider.querySelector('.before-image');
            const handle = slider.querySelector('.slider-handle');

            range.addEventListener('input', (e) => {
                const sliderValue = e.target.value;
                beforeImage.style.clipPath = `polygon(0 0, ${sliderValue}% 0, ${sliderValue}% 100%, 0 100%)`;
                handle.style.left = `${sliderValue}%`;
            });

            // Detect click vs drag for navigation
            let startX = 0;
            range.addEventListener('mousedown', (e) => {
                startX = e.clientX;
            });
            range.addEventListener('mouseup', (e) => {
                const diff = Math.abs(e.clientX - startX);
                // If mouse moved less than 5 pixels, it's considered a click
                if (diff < 5) {
                    const card = e.target.closest('.portfolio-card');
                    if(card && card.getAttribute('data-link')) {
                        window.location.href = card.getAttribute('data-link');
                    }
                }
            });
        });

        // Video Modal Logic
        const modal = document.getElementById('videoModal');
        const iframe = document.getElementById('youtubePlayer');
        const closeBtn = document.querySelector('.close-modal');
        const portfolioCards = document.querySelectorAll('.portfolio-card');

        // Open modal on card click
        portfolioCards.forEach(card => {
            card.addEventListener('click', (e) => {
                // Navigation for VFX cards is handled inside the mouseup listener above to prevent slider conflict
                if (card.classList.contains('vfx-card')) {
                    return;
                }
                
                // Nếu dự án có gắn link trang con, sẽ chuyển hướng sang trang đó
                const pageLink = card.getAttribute('data-link');
                if (pageLink && pageLink !== 'undefined') {
                    window.location.href = pageLink;
                    return;
                }
                
                // Nếu dự án chỉ có data-video-id, sẽ mở cửa sổ video (Modal)
                const videoId = card.getAttribute('data-video-id');
                if (videoId && videoId !== 'undefined') {
                    // Using youtube nocookie for better privacy, and autoplay=1
                    iframe.src = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`;
                    modal.style.display = 'block';
                }
            });
        });

        // Close modal
        const closeModal = () => {
            modal.style.display = 'none';
            iframe.src = ''; // Stop video playback
        };

        if(closeBtn) closeBtn.addEventListener('click', closeModal);
        
        // Close on outside click
        window.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal();
            }
        });
        
        // Close on escape key
        window.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal.style.display === 'block') {
                closeModal();
            }
        });

        // Simple scroll animation for elements (fade up)
        const observerOptions = {
            threshold: 0.1,
            rootMargin: "0px 0px -50px 0px"
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = "1";
                    entry.target.style.transform = "translateY(0)";
                    observer.unobserve(entry.target);
                }
            });
        }, observerOptions);

        // Apply initial styles and observe
        const animatedElements = document.querySelectorAll('.portfolio-card, .about-text, .skills, .clients-grid');
        animatedElements.forEach(el => {
            el.style.opacity = "0";
            el.style.transform = "translateY(30px)";
            el.style.transition = "all 0.6s cubic-bezier(0.25, 0.8, 0.25, 1)";
            observer.observe(el);
        });
    }
});
