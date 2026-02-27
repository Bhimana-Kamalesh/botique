document.addEventListener('DOMContentLoaded', () => {
    /* ---------------------------------
       1. Header & Navigation Logic
       --------------------------------- */
    const header = document.getElementById('header');
    const menuToggle = document.getElementById('menu-toggle');
    const navList = document.querySelector('.nav-list');

    // Sticky Header
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // Mobile Menu Toggle
    menuToggle.addEventListener('click', () => {
        navList.classList.toggle('active');
        const icon = menuToggle.querySelector('i');
        if (navList.classList.contains('active')) {
            icon.classList.remove('ph-list');
            icon.classList.add('ph-x');
        } else {
            icon.classList.remove('ph-x');
            icon.classList.add('ph-list');
        }
    });

    // Close mobile menu on link click
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            navList.classList.remove('active');
            const icon = menuToggle.querySelector('i');
            icon.classList.remove('ph-x');
            icon.classList.add('ph-list');
        });
    });

    /* ---------------------------------
       2. Scroll Reveal Animations & Parallax
       --------------------------------- */
    const revealElements = document.querySelectorAll('.section-scroll-reveal, .fade-in-up');

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px"
    });

    revealElements.forEach(el => {
        revealObserver.observe(el);
    });

    // Simple Parallax for Hero
    const parallaxBg = document.querySelector('.parallax');
    window.addEventListener('scroll', () => {
        const scrolled = window.scrollY;
        if (parallaxBg && scrolled < window.innerHeight) {
            parallaxBg.style.transform = `translateY(${scrolled * 0.4}px)`;
        }
    });

    /* ---------------------------------
       3. Dynamic Product Rendering & Filtering
       --------------------------------- */
    const productGrid = document.getElementById('product-grid');
    const filterBtns = document.querySelectorAll('.filter-btn');

    // Function to render products
    function renderProducts(productsToRender) {
        productGrid.innerHTML = '';

        productsToRender.forEach((product, index) => {
            // Generate swatches HTML
            const swatchesHtml = product.colors.map(color =>
                `<div class="swatch" style="background-color: ${color};" title="${color}"></div>`
            ).join('');

            const productCard = document.createElement('div');
            productCard.className = 'product-card';
            // Staggered animation delay
            productCard.style.animation = `fadeInUp 0.5s ease forwards ${index * 0.1}s`;
            productCard.style.opacity = '0';

            productCard.innerHTML = `
                <div class="product-image-wrap">
                    <img src="${product.imageMain}" alt="${product.title}" class="product-img-main" loading="lazy">
                    <img src="${product.imageHover}" alt="${product.title}" class="product-img-hover" loading="lazy">
                    <div class="product-actions">
                        <button class="action-btn quick-view-btn" data-id="${product.id}" title="Quick View">
                            <i class="ph ph-eye"></i>
                        </button>
                        <button class="action-btn full-width add-to-cart-btn" data-id="${product.id}">
                            Add to Cart
                        </button>
                        <button class="action-btn wishlist-btn" title="Add to Wishlist">
                            <i class="ph ph-heart"></i>
                        </button>
                    </div>
                </div>
                <div class="product-info">
                    <div class="product-brand">${product.brand}</div>
                    <div class="product-title">${product.title}</div>
                    <div class="product-price">$${product.price.toFixed(2)}</div>
                    <div class="product-swatches">
                        ${swatchesHtml}
                    </div>
                </div>
            `;
            productGrid.appendChild(productCard);
        });

        // Re-attach quick view event listeners for new elements
        attachQuickViewListeners();
    }

    // Add CSS Keyframes for staggered load
    const styleSheet = document.createElement("style");
    styleSheet.innerText = `
      @keyframes fadeInUp {
        from { opacity: 0; transform: translateY(20px); }
        to { opacity: 1; transform: translateY(0); }
      }
    `;
    document.head.appendChild(styleSheet);

    // Initial render
    renderProducts(products);

    // Filtering logic
    filterBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            // Update active state
            filterBtns.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');

            const category = e.target.getAttribute('data-filter');

            if (category === 'All') {
                renderProducts(products);
            } else {
                const filtered = products.filter(p => p.category === category);
                renderProducts(filtered);
            }
        });
    });

    /* ---------------------------------
       4. Quick View Modal
       --------------------------------- */
    const modal = document.getElementById('quick-view-modal');
    const modalClose = document.querySelector('.modal-close');

    // Elements injected inside modal
    const modalImg = document.getElementById('modal-img');
    const modalTitle = document.getElementById('modal-title');
    const modalPrice = document.getElementById('modal-price');
    const modalColors = document.getElementById('modal-colors');

    function attachQuickViewListeners() {
        const quickViewBtns = document.querySelectorAll('.quick-view-btn');
        quickViewBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const productId = e.currentTarget.getAttribute('data-id');
                const product = products.find(p => p.id === productId);

                if (product) {
                    modalImg.src = product.imageMain;
                    modalTitle.textContent = product.title;
                    modalPrice.textContent = `$${product.price.toFixed(2)}`;

                    // Render colors in modal
                    modalColors.innerHTML = product.colors.map((color, idx) =>
                        `<div class="swatch ${idx === 0 ? 'active' : ''}" style="background-color: ${color};"></div>`
                    ).join('');

                    modal.classList.add('active');
                    document.body.style.overflow = 'hidden'; // Prevent background scrolling
                }
            });
        });
    }

    // Close Modal
    modalClose.addEventListener('click', () => {
        modal.classList.remove('active');
        document.body.style.overflow = 'auto';
    });

    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('active');
            document.body.style.overflow = 'auto';
        }
    });

    /* ---------------------------------
       5. Simple Cart Interaction
       --------------------------------- */
    const cartCounts = document.querySelectorAll('.cart-count');
    let cartTotal = 0;

    document.addEventListener('click', (e) => {
        // Handle add to cart clicks
        if (e.target.closest('.add-to-cart-btn') || e.target.closest('.modal-add-cart')) {
            cartTotal++;
            cartCounts.forEach(el => el.textContent = cartTotal);

            // Simple visual feedback
            const btn = e.target.closest('button');
            const originalText = btn.innerHTML;
            btn.textContent = 'Added!';
            btn.style.backgroundColor = 'var(--color-accent)';
            btn.style.color = 'white';
            btn.style.borderColor = 'var(--color-accent)';

            // Close modal if open
            if (e.target.closest('.modal-add-cart')) {
                setTimeout(() => {
                    modal.classList.remove('active');
                    document.body.style.overflow = 'auto';
                }, 800);
            }

            setTimeout(() => {
                btn.innerHTML = originalText;
                btn.style.backgroundColor = '';
                btn.style.color = '';
                btn.style.borderColor = '';
            }, 2000);
        }
    });
});
