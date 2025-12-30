// Client-Facing Website JavaScript
class ClientApp {
    constructor() {
        this.API_BASE = '/admin/api';
        this.properties = [];
        this.projects = [];
        this.currentFilter = 'all';
        this.isLoading = false;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadInitialData();
        this.setupSmoothScrolling();
        this.setupScrollEffects();
    }

    setupEventListeners() {
        // Mobile Navigation
        this.setupMobileNav();
        
        // Property Filters
        this.setupPropertyFilters();
        
        // Contact Form
        this.setupContactForm();
        
        // Client Login Form
        this.setupClientLogin();
        
        // Modal Events
        this.setupModals();
        
        // Service Cards
        this.setupServiceCards();
    }

    // Mobile Navigation
    setupMobileNav() {
        const hamburger = document.querySelector('.hamburger');
        const navMenu = document.querySelector('.nav-menu');

        if (hamburger && navMenu) {
            hamburger.addEventListener('click', () => {
                hamburger.classList.toggle('active');
                navMenu.classList.toggle('active');
            });

            // Close mobile menu when clicking on links
            document.querySelectorAll('.nav-menu a').forEach(link => {
                link.addEventListener('click', () => {
                    hamburger.classList.remove('active');
                    navMenu.classList.remove('active');
                });
            });

            // Close mobile menu when clicking outside
            document.addEventListener('click', (e) => {
                if (!hamburger.contains(e.target) && !navMenu.contains(e.target)) {
                    hamburger.classList.remove('active');
                    navMenu.classList.remove('active');
                }
            });
        }
    }

    // Smooth Scrolling
    setupSmoothScrolling() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                e.preventDefault();
                const href = anchor.getAttribute('href');
                
                // Only process valid anchor links, not external URLs
                if (href && href.startsWith('#') && href.length > 1) {
                    try {
                        const target = document.querySelector(href);
                        if (target) {
                            const header = document.querySelector('.header');
                            const headerHeight = header ? header.offsetHeight : 0;
                            const targetPosition = target.offsetTop - headerHeight - 20;
                            
                            window.scrollTo({
                                top: targetPosition,
                                behavior: 'smooth'
                            });
                        }
                    } catch (error) {
                        console.warn('Invalid selector for smooth scrolling:', href);
                    }
                }
            });
        });
    }

    // Scroll Effects
    setupScrollEffects() {
        // Header background on scroll
        const header = document.querySelector('.header');
        const handleScroll = () => {
            if (window.scrollY > 100) {
                header.style.background = 'rgba(255, 255, 255, 0.98)';
            } else {
                header.style.background = 'rgba(255, 255, 255, 0.95)';
            }
        };

        window.addEventListener('scroll', handleScroll);

        // Fade in animations
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('fade-in-up');
                }
            });
        }, observerOptions);

        // Observe sections for animations
        document.querySelectorAll('section').forEach(section => {
            observer.observe(section);
        });
    }

    // Property Filters
    setupPropertyFilters() {
        const filterBtns = document.querySelectorAll('.filter-btn');
        
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                // Update active button
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                // Apply filter
                this.currentFilter = btn.dataset.filter;
                this.renderProperties();
            });
        });
    }

    // Contact Form
    setupContactForm() {
        const contactForm = document.getElementById('contact-form');
        
        if (contactForm) {
            contactForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                
                const submitBtn = contactForm.querySelector('button[type="submit"]');
                const originalText = submitBtn.textContent;
                
                try {
                    // Show loading state
                    submitBtn.disabled = true;
                    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
                    
                    const formData = new FormData(contactForm);
                    const contactData = Object.fromEntries(formData.entries());
                    
                    const response = await fetch(`${this.API_BASE}/contacts/contact`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify(contactData)
                    });
                    
                    const result = await response.json();
                    
                    if (result.success) {
                        this.showToast(result.message, 'success');
                        contactForm.reset();
                    } else {
                        throw new Error(result.error || 'Failed to submit inquiry');
                    }
                    
                } catch (error) {
                    console.error('Contact form error:', error);
                    this.showToast(error.message || 'Sorry, there was an error sending your request. Please try again or call us directly.', 'error');
                } finally {
                    // Reset button state
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = originalText;
                }
            });
        }
    }

    // Client Login
    setupClientLogin() {
        const loginForm = document.getElementById('client-login-form');
        
        if (loginForm) {
            loginForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                
                const submitBtn = loginForm.querySelector('button[type="submit"]');
                const originalText = submitBtn.textContent;
                
                try {
                    // Show loading state
                    submitBtn.disabled = true;
                    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Logging in...';
                    
                    const formData = new FormData(loginForm);
                    const loginData = Object.fromEntries(formData.entries());
                    
                    const response = await fetch(`${this.API_BASE}/contacts/client-login`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify(loginData)
                    });
                    
                    const result = await response.json();
                    
                    if (result.success) {
                        this.showClientProject(result.project);
                        loginForm.reset();
                        if (result.isDemo) {
                            this.showToast('Demo login successful! This is a sample project for demonstration purposes.', 'info');
                        }
                    } else {
                        throw new Error(result.error || 'Login failed');
                    }
                    
                } catch (error) {
                    console.error('Client login error:', error);
                    this.showToast(error.message || 'Login failed. Please check your credentials and try again.', 'error');
                } finally {
                    // Reset button state
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = originalText;
                }
            });
        }
    }

    // Modal Setup
    setupModals() {
        // Service Modal buttons
        document.querySelectorAll('button[data-service]').forEach(button => {
            button.addEventListener('click', (e) => {
                const serviceType = e.target.getAttribute('data-service');
                this.openServiceModal(serviceType);
            });
        });

        // Close buttons
        const closeServiceBtn = document.getElementById('close-service-modal');
        const closeProjectBtn = document.getElementById('close-project-modal');
        
        if (closeServiceBtn) {
            closeServiceBtn.addEventListener('click', () => {
                this.closeServiceModal();
            });
        }
        
        if (closeProjectBtn) {
            closeProjectBtn.addEventListener('click', () => {
                this.closeProjectModal();
            });
        }

        // Close modals when clicking outside
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.hideModal(modal);
                }
            });
        });
    }

    // Service Modal Methods
    openServiceModal(serviceType) {
        const modal = document.getElementById('service-modal');
        const content = document.getElementById('service-modal-content');
        
        content.innerHTML = this.getServiceModalContent(serviceType);
        this.showModal(modal);
        
        // Add event listener for the request service quote button
        const quoteBtn = modal.querySelector('.request-service-quote-btn');
        if (quoteBtn) {
            quoteBtn.addEventListener('click', (e) => {
                const serviceType = e.target.getAttribute('data-service-type');
                this.requestServiceQuote(serviceType);
            });
        }
    }

    closeServiceModal() {
        const modal = document.getElementById('service-modal');
        this.hideModal(modal);
    }

    closeProjectModal() {
        const modal = document.getElementById('project-modal');
        this.hideModal(modal);
    }

    // Service Cards Setup
    setupServiceCards() {
        // Add hover effects and interactions
        document.querySelectorAll('.service-card').forEach(card => {
            card.addEventListener('mouseenter', () => {
                card.style.transform = 'translateY(-10px) scale(1.02)';
            });
            
            card.addEventListener('mouseleave', () => {
                card.style.transform = 'translateY(-10px)';
            });
        });
    }

    // Load Initial Data
    async loadInitialData() {
        try {
            await this.loadProperties();
            await this.loadProjects();
            this.renderProperties();
            this.renderGallery();
        } catch (error) {
            console.error('Error loading initial data:', error);
        }
    }

    // Load Properties (from projects data)
    async loadProperties() {
        if (this.isLoading) return; // Prevent concurrent loading
        
        try {
            this.isLoading = true;
            const response = await fetch(`${this.API_BASE}/projects`);
            const data = await response.json();
            
            // Convert projects to properties for display
            this.properties = this.convertProjectsToProperties(data.projects || []);
        } catch (error) {
            console.error('Error loading properties:', error);
            this.properties = this.getSampleProperties();
        } finally {
            this.isLoading = false;
        }
    }

    // Load Projects for Gallery
    async loadProjects() {
        if (this.isLoading) return; // Prevent concurrent loading
        
        try {
            const response = await fetch(`${this.API_BASE}/projects`);
            const data = await response.json();
            this.projects = data.projects || [];
        } catch (error) {
            console.error('Error loading projects:', error);
            this.projects = [];
        }
    }

    // Convert Projects to Properties (All projects with for-sale/for-rent listing types)
    convertProjectsToProperties(projects) {
        // Filter to show all projects that are for sale or rent (completed and non-completed)
        const availableProperties = projects.filter(project => 
            project.listingType === 'for-sale' || project.listingType === 'for-rent'
        );
        
        return availableProperties.map(project => {
            // Determine price based on listing type
            let priceDisplay = 'Price on Request';
            if (project.listingType === 'for-sale' && project.price) {
                priceDisplay = `$${this.formatNumber(project.price)}`;
            } else if (project.listingType === 'for-rent' && project.monthlyRent) {
                priceDisplay = `$${this.formatNumber(project.monthlyRent)}/month`;
            }
            
            // Use stored listing image URL first, then fallback to placeholder
            let imageUrl = this.getPlaceholderImage(); // Default fallback
            
            if (project.listingImageUrl) {
                imageUrl = project.listingImageUrl; // Use stored listing image URL
                console.log('Using stored listing image for', project.name, ':', imageUrl);
            } else {
                console.log('No listing image found for project:', project.name, 'using placeholder');
            }
            
            return {
                id: project.id,
                title: project.name,
                location: project.location || project.address || 'Location TBD',
                price: priceDisplay,
                type: this.getPropertyType(project.listingType, project.status),
                bedrooms: project.bedrooms || 'N/A',
                bathrooms: project.bathrooms || 'N/A',
                sqft: project.squareFootage || 'N/A',
                image: imageUrl,
                status: project.status,
                description: project.description,
                projectFiles: project.ProjectFiles || [],
                s3Images: project.s3Images || []
            };
        });
    }

    // Get Property Type from listingType field and status
    getPropertyType(listingType, status) {
        // If not completed, it's new construction
        if (status !== 'Completed' && (listingType === 'for-sale' || listingType === 'for-rent')) {
            return 'new';
        }
        
        if (listingType === 'for-sale') return 'sale';
        if (listingType === 'for-rent') return 'rent';
        return 'sale'; // default fallback
    }

    // Get Placeholder Image
    getPlaceholderImage() {
        const images = [
            'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=400',
            'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=400',
            'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=400',
            'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=400',
            'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=400'
        ];
        return images[Math.floor(Math.random() * images.length)];
    }

    // Sample Properties (fallback)
    getSampleProperties() {
        return [
            {
                id: 'prop-1',
                title: 'Modern Family Home',
                location: '123 Maple Street, Suburbia',
                price: '$850,000',
                type: 'sale',
                bedrooms: 4,
                bathrooms: 3,
                sqft: 2500,
                image: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=400'
            },
            {
                id: 'prop-2', 
                title: 'Downtown Luxury Apartment',
                location: '456 City Center Blvd',
                price: '$3,200/month',
                type: 'rent',
                bedrooms: 2,
                bathrooms: 2,
                sqft: 1200,
                image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=400'
            },
            {
                id: 'prop-3',
                title: 'New Construction Villa',
                location: '789 Oak Ridge Drive',
                price: '$1,200,000',
                type: 'new',
                bedrooms: 5,
                bathrooms: 4,
                sqft: 3500,
                image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=400'
            }
        ];
    }

    // Render Properties
    renderProperties() {
        const grid = document.getElementById('properties-grid');
        if (!grid) return;

        let filteredProperties = this.properties;
        
        if (this.currentFilter !== 'all') {
            filteredProperties = this.properties.filter(prop => prop.type === this.currentFilter);
        }

        if (filteredProperties.length === 0) {
            grid.innerHTML = `
                <div class="text-center" style="grid-column: 1 / -1;">
                    <p>No properties found for the selected filter.</p>
                </div>
            `;
            return;
        }

        grid.innerHTML = filteredProperties.map(property => `
            <div class="property-card clickable-property" data-type="${property.type}" data-property-id="${property.id}">
                <div class="property-image">
                    <img src="${property.image}" alt="${property.title}" loading="lazy">
                    <div class="property-badge">${this.getPropertyBadge(property.type)}</div>
                </div>
                <div class="property-content">
                    <h3 class="property-title">${property.title}</h3>
                    <div class="property-location">
                        <i class="fas fa-map-marker-alt"></i>
                        <span>${property.location}</span>
                    </div>
                    <div class="property-features">
                        <div class="feature">
                            <i class="fas fa-bed"></i>
                            <span>${property.bedrooms} beds</span>
                        </div>
                        <div class="feature">
                            <i class="fas fa-bath"></i>
                            <span>${property.bathrooms} baths</span>
                        </div>
                        <div class="feature">
                            <i class="fas fa-ruler-combined"></i>
                            <span>${this.formatNumber(property.sqft)} sq ft</span>
                        </div>
                    </div>
                    <div class="property-price">${property.price}</div>
                    <button class="btn btn-outline contact-property-btn" data-property-id="${property.id}">
                        <i class="fas fa-phone"></i> Contact Us
                    </button>
                </div>
            </div>
        `).join('');

        // Add event listeners for property contact buttons
        document.querySelectorAll('.contact-property-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                e.stopPropagation(); // Prevent card click when clicking contact button
                const propertyId = e.target.closest('button').getAttribute('data-property-id');
                this.contactAboutProperty(propertyId);
            });
        });

        // Add event listeners for clickable property cards
        document.querySelectorAll('.clickable-property').forEach(card => {
            card.addEventListener('click', (e) => {
                const propertyId = card.getAttribute('data-property-id');
                window.location.href = `property-details.html?id=${propertyId}`;
            });
        });
    }

    // Get Property Badge Text
    getPropertyBadge(type) {
        const badges = {
            'sale': 'For Sale',
            'rent': 'For Rent', 
            'new': 'New Build'
        };
        return badges[type] || 'Available';
    }

    // Contact About Property
    contactAboutProperty(propertyId) {
        const property = this.properties.find(p => p.id === propertyId);
        if (property) {
            // Navigate to contact page with property info
            const propertyType = property.type === 'rent' ? 'rent-home' : 'buy-home';
            const message = encodeURIComponent(`I'm interested in learning more about "${property.title}" located at ${property.location}. Please contact me with more details.`);
            window.location.href = `contact.html?service=${propertyType}&message=${message}`;
        }
    }

    // Render Gallery
    renderGallery() {
        const gallery = document.getElementById('project-gallery');
        if (!gallery) return;

        const galleryProjects = this.projects.slice(0, 6); // Show first 6 projects

        if (galleryProjects.length === 0) {
            gallery.innerHTML = `
                <div class="text-center" style="grid-column: 1 / -1;">
                    <p>Project gallery coming soon...</p>
                </div>
            `;
            return;
        }

        gallery.innerHTML = galleryProjects.map(project => `
            <div class="gallery-item" data-project-id="${project.id}">
                <img src="${this.getPlaceholderImage()}" alt="${project.name}" loading="lazy">
                <div class="gallery-overlay">
                    <div class="gallery-info">
                        <h3>${project.name}</h3>
                        <p>${project.type} • ${project.progress || 0}% Complete</p>
                    </div>
                </div>
            </div>
        `).join('');

        // Add event listeners for gallery items
        document.querySelectorAll('.gallery-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const projectId = e.currentTarget.getAttribute('data-project-id');
                this.showProjectDetails(projectId);
            });
        });
    }

    // Show Project Details
    showProjectDetails(projectId) {
        const project = this.projects.find(p => p.id === projectId);
        if (!project) return;

        const modal = document.getElementById('service-modal');
        const content = document.getElementById('service-modal-content');
        
        // Calculate project duration if dates are available
        const duration = this.calculateProjectDuration(project.startDate, project.endDate);
        const isCompleted = project.status === 'Completed';
        const completionDate = isCompleted && project.endDate ? this.formatDate(project.endDate) : null;
        
        // Determine image to use
        const projectImage = project.listingImageUrl || this.getPlaceholderImage();
        
        content.innerHTML = `
            <div style="padding: 2rem; max-height: 80vh; overflow-y: auto;">
                <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.5rem;">
                    <div>
                        <h2 style="margin: 0; color: var(--primary-color);">${project.name}</h2>
                        <p style="color: var(--text-light); margin: 0.5rem 0; font-size: 1.1rem;">${project.type}</p>
                        <div style="display: inline-block; padding: 0.25rem 0.75rem; background: ${this.getStatusColor(project.status)}; color: white; border-radius: 20px; font-size: 0.9rem; font-weight: 500;">
                            ${project.status}
                        </div>
                    </div>
                    ${isCompleted ? `
                        <div style="text-align: right; color: var(--secondary-color);">
                            <div style="font-size: 0.9rem; color: var(--text-light);">Completed</div>
                            <div style="font-size: 1.1rem; font-weight: 600;">${completionDate}</div>
                        </div>
                    ` : ''}
                </div>
                
                <div style="margin-bottom: 2rem;">
                    <img src="${projectImage}" alt="${project.name}" 
                         style="width: 100%; height: 250px; object-fit: cover; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
                </div>
                
                ${project.description ? `
                <div style="margin-bottom: 2rem;">
                    <h3 style="color: var(--primary-color); margin-bottom: 0.75rem;">Project Overview</h3>
                    <p style="line-height: 1.6; color: var(--text-dark);">${project.description}</p>
                </div>
                ` : ''}
                
                <!-- Project Timeline & Duration -->
                ${duration || project.startDate || project.endDate ? `
                <div style="background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%); padding: 1.5rem; border-radius: 12px; margin-bottom: 2rem;">
                    <h3 style="color: var(--primary-color); margin-bottom: 1rem;">
                        <i class="fas fa-calendar-alt" style="margin-right: 0.5rem;"></i>Project Timeline
                    </h3>
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1.5rem;">
                        ${project.startDate ? `
                        <div>
                            <div style="font-weight: 600; color: var(--secondary-color); margin-bottom: 0.25rem;">Start Date</div>
                            <div style="font-size: 1.1rem;">${this.formatDate(project.startDate)}</div>
                        </div>
                        ` : ''}
                        
                        ${project.endDate ? `
                        <div>
                            <div style="font-weight: 600; color: var(--secondary-color); margin-bottom: 0.25rem;">
                                ${isCompleted ? 'Completion Date' : 'Expected Completion'}
                            </div>
                            <div style="font-size: 1.1rem;">${this.formatDate(project.endDate)}</div>
                        </div>
                        ` : ''}
                        
                        ${duration ? `
                        <div>
                            <div style="font-weight: 600; color: var(--secondary-color); margin-bottom: 0.25rem;">Duration</div>
                            <div style="font-size: 1.1rem; color: var(--accent-color); font-weight: 600;">${duration}</div>
                        </div>
                        ` : ''}
                    </div>
                </div>
                ` : ''}
                
                <!-- Project Specifications -->
                ${this.hasProjectSpecs(project) ? `
                <div style="margin-bottom: 2rem;">
                    <h3 style="color: var(--primary-color); margin-bottom: 1rem;">
                        <i class="fas fa-home" style="margin-right: 0.5rem;"></i>Project Specifications
                    </h3>
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1rem;">
                        ${project.bedrooms ? `
                        <div style="text-align: center; padding: 1rem; background: white; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.05);">
                            <i class="fas fa-bed" style="font-size: 1.5rem; color: var(--secondary-color); margin-bottom: 0.5rem;"></i>
                            <div style="font-size: 1.2rem; font-weight: 600;">${project.bedrooms}</div>
                            <div style="font-size: 0.9rem; color: var(--text-light);">Bedrooms</div>
                        </div>
                        ` : ''}
                        
                        ${project.bathrooms ? `
                        <div style="text-align: center; padding: 1rem; background: white; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.05);">
                            <i class="fas fa-bath" style="font-size: 1.5rem; color: var(--secondary-color); margin-bottom: 0.5rem;"></i>
                            <div style="font-size: 1.2rem; font-weight: 600;">${project.bathrooms}</div>
                            <div style="font-size: 0.9rem; color: var(--text-light);">Bathrooms</div>
                        </div>
                        ` : ''}
                        
                        ${project.squareFootage ? `
                        <div style="text-align: center; padding: 1rem; background: white; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.05);">
                            <i class="fas fa-ruler-combined" style="font-size: 1.5rem; color: var(--secondary-color); margin-bottom: 0.5rem;"></i>
                            <div style="font-size: 1.2rem; font-weight: 600;">${this.formatNumber(project.squareFootage)}</div>
                            <div style="font-size: 0.9rem; color: var(--text-light);">Sq Ft</div>
                        </div>
                        ` : ''}
                    </div>
                </div>
                ` : ''}
                
                <!-- Location & Team Information -->
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; margin-bottom: 2rem;">
                    ${this.hasLocationInfo(project) ? `
                    <div>
                        <h3 style="color: var(--primary-color); margin-bottom: 1rem;">
                            <i class="fas fa-map-marker-alt" style="margin-right: 0.5rem;"></i>Location
                        </h3>
                        <div style="background: white; padding: 1.25rem; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.05);">
                            ${project.address || project.location ? `
                                <div style="margin-bottom: 0.5rem;">
                                    <strong>${project.address || project.location}</strong>
                                </div>
                            ` : ''}
                            ${project.city || project.state || project.zipCode ? `
                                <div style="color: var(--text-light);">
                                    ${[project.city, project.state, project.zipCode].filter(Boolean).join(', ')}
                                </div>
                            ` : ''}
                        </div>
                    </div>
                    ` : ''}
                    
                    ${this.hasTeamInfo(project) ? `
                    <div>
                        <h3 style="color: var(--primary-color); margin-bottom: 1rem;">
                            <i class="fas fa-users" style="margin-right: 0.5rem;"></i>Project Team
                        </h3>
                        <div style="background: white; padding: 1.25rem; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.05);">
                            ${project.contractor ? `
                                <div style="margin-bottom: 0.75rem;">
                                    <strong>Contractor:</strong><br>
                                    <span style="color: var(--text-light);">${project.contractor}</span>
                                </div>
                            ` : ''}
                            ${project.architect ? `
                                <div style="margin-bottom: 0.75rem;">
                                    <strong>Architect:</strong><br>
                                    <span style="color: var(--text-light);">${project.architect}</span>
                                </div>
                            ` : ''}
                            ${project.projectManager ? `
                                <div>
                                    <strong>Project Manager:</strong><br>
                                    <span style="color: var(--text-light);">${project.projectManager}</span>
                                </div>
                            ` : ''}
                        </div>
                    </div>
                    ` : ''}
                </div>
                
                <!-- Progress Section -->
                ${typeof project.progress === 'number' ? `
                <div style="margin-bottom: 2rem;">
                    <h3 style="color: var(--primary-color); margin-bottom: 1rem;">
                        <i class="fas fa-tasks" style="margin-right: 0.5rem;"></i>Project Progress
                    </h3>
                    <div style="background: white; padding: 1.5rem; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.05);">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem;">
                            <span style="font-weight: 600;">Overall Progress</span>
                            <span style="font-size: 1.2rem; font-weight: 600; color: var(--secondary-color);">${project.progress}%</span>
                        </div>
                        <div style="width: 100%; height: 12px; background: #e1e8ed; border-radius: 6px; overflow: hidden;">
                            <div style="width: ${project.progress}%; height: 100%; background: linear-gradient(90deg, #3498db, #2ecc71); transition: width 0.3s ease;"></div>
                        </div>
                    </div>
                </div>
                ` : ''}
                
                <!-- Listing Information (if available) -->
                ${this.hasListingInfo(project) ? `
                <div style="margin-bottom: 2rem;">
                    <h3 style="color: var(--primary-color); margin-bottom: 1rem;">
                        <i class="fas fa-tag" style="margin-right: 0.5rem;"></i>Listing Information
                    </h3>
                    <div style="background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%); padding: 1.5rem; border-radius: 12px;">
                        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1.5rem;">
                            ${project.listingType ? `
                            <div>
                                <div style="font-weight: 600; color: var(--secondary-color); margin-bottom: 0.25rem;">Listing Type</div>
                                <div style="font-size: 1.1rem; text-transform: capitalize;">${project.listingType.replace('-', ' ')}</div>
                            </div>
                            ` : ''}
                            
                            ${project.price ? `
                            <div>
                                <div style="font-weight: 600; color: var(--secondary-color); margin-bottom: 0.25rem;">Sale Price</div>
                                <div style="font-size: 1.2rem; color: var(--accent-color); font-weight: 600;">$${this.formatNumber(project.price)}</div>
                            </div>
                            ` : ''}
                            
                            ${project.monthlyRent ? `
                            <div>
                                <div style="font-weight: 600; color: var(--secondary-color); margin-bottom: 0.25rem;">Monthly Rent</div>
                                <div style="font-size: 1.2rem; color: var(--accent-color); font-weight: 600;">$${this.formatNumber(project.monthlyRent)}/month</div>
                            </div>
                            ` : ''}
                        </div>
                    </div>
                </div>
                ` : ''}
                
                <!-- Additional Notes -->
                ${project.notes ? `
                <div style="margin-bottom: 2rem;">
                    <h3 style="color: var(--primary-color); margin-bottom: 1rem;">
                        <i class="fas fa-sticky-note" style="margin-right: 0.5rem;"></i>Additional Notes
                    </h3>
                    <div style="background: white; padding: 1.25rem; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.05); font-style: italic; color: var(--text-light);">
                        ${project.notes}
                    </div>
                </div>
                ` : ''}
                
                <!-- Action Buttons -->
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-top: 2rem;">
                    <button class="btn btn-outline contact-about-project-btn" data-project-id="${project.id}">
                        <i class="fas fa-phone"></i> Contact Us
                    </button>
                    <button class="btn btn-primary contact-about-project-btn" data-project-id="${project.id}">
                        <i class="fas fa-envelope"></i> Get Similar Project Quote
                    </button>
                </div>
            </div>
        `;
        
        this.showModal(modal);
        
        // Add event listener for the contact about project buttons
        const contactBtns = modal.querySelectorAll('.contact-about-project-btn');
        contactBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const projectId = e.target.closest('button').getAttribute('data-project-id');
                this.contactAboutProject(projectId);
            });
        });
    }

    // Contact About Project
    contactAboutProject(projectId) {
        const project = this.projects.find(p => p.id === projectId);
        this.hideModal(document.getElementById('service-modal'));
        
        if (project) {
            // Scroll to contact section and pre-fill form
            document.querySelector('#contact').scrollIntoView({ behavior: 'smooth' });
            
            setTimeout(() => {
                const serviceField = document.querySelector('select[name="serviceType"]');
                const messageField = document.querySelector('textarea[name="message"]');
                
                if (serviceField && messageField) {
                    // Set service type based on project type
                    if (project.type.toLowerCase().includes('commercial')) {
                        serviceField.value = 'commercial';
                    } else if (project.type.toLowerCase().includes('residential')) {
                        serviceField.value = 'custom-home';
                    } else {
                        serviceField.value = 'consultation';
                    }
                    
                    messageField.value = `I'm interested in a similar project to "${project.name}" (${project.type}). Please provide me with a consultation and quote for a similar project.`;
                }
            }, 500);
        }
    }

    // Find Project (for client login)
    async findProject(projectId, email) {
        try {
            // First try to find by exact ID
            let project = this.projects.find(p => p.id === projectId);
            
            if (!project) {
                // Try to find by partial match or demo projects
                project = this.projects.find(p => 
                    p.id.includes(projectId.toLowerCase()) || 
                    p.name.toLowerCase().includes(projectId.toLowerCase())
                );
            }
            
            // For demo purposes, accept demo credentials
            if ((projectId === 'demo-1' || projectId === 'demo-2') && email.includes('@')) {
                project = this.projects.find(p => p.id === projectId);
            }
            
            return project;
        } catch (error) {
            console.error('Error finding project:', error);
            return null;
        }
    }

    // Show Client Project
    showClientProject(project) {
        const modal = document.getElementById('project-modal');
        const content = document.getElementById('project-modal-content');
        
        content.innerHTML = `
            <div style="padding: 2rem;">
                <h2>Welcome to Your Project Portal</h2>
                <h3>${project.name}</h3>
                <p style="color: var(--text-light); margin-bottom: 2rem;">${project.type}</p>
                
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; margin-bottom: 2rem;">
                    <div>
                        <h4>Project Status</h4>
                        <p><strong>${project.status}</strong></p>
                        <p>Progress: ${project.progress || 0}%</p>
                        <div style="width: 100%; height: 8px; background: #e1e8ed; border-radius: 4px; margin-top: 0.5rem;">
                            <div style="width: ${project.progress || 0}%; height: 100%; background: linear-gradient(90deg, #3498db, #2ecc71); border-radius: 4px;"></div>
                        </div>
                    </div>
                    
                    <div>
                        <h4>Project Details</h4>
                        ${project.contractor ? `<p><strong>Contractor:</strong> ${project.contractor}</p>` : ''}
                        ${project.startDate ? `<p><strong>Started:</strong> ${this.formatDate(project.startDate)}</p>` : ''}
                        ${project.endDate ? `<p><strong>Expected Completion:</strong> ${this.formatDate(project.endDate)}</p>` : ''}
                    </div>
                </div>
                
                <div style="margin-bottom: 2rem;">
                    <h4>Recent Updates</h4>
                    <div style="background: var(--bg-light); padding: 1rem; border-radius: 8px;">
                        <p><strong>Latest Update:</strong> Project is progressing well. Foundation work completed and framing has begun.</p>
                        <p style="color: var(--text-light); font-size: 0.9rem;">Updated 2 days ago</p>
                    </div>
                </div>
                
                <div style="margin-bottom: 2rem;">
                    <h4>Project Photos</h4>
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1rem;">
                        <img src="${this.getPlaceholderImage()}" alt="Project photo" style="width: 100%; height: 150px; object-fit: cover; border-radius: 8px;">
                        <img src="${this.getPlaceholderImage()}" alt="Project photo" style="width: 100%; height: 150px; object-fit: cover; border-radius: 8px;">
                        <img src="${this.getPlaceholderImage()}" alt="Project photo" style="width: 100%; height: 150px; object-fit: cover; border-radius: 8px;">
                    </div>
                </div>
                
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                    <button class="btn btn-outline contact-project-manager-btn" data-project-id="${project.id}">
                        <i class="fas fa-comments"></i> Message Project Manager
                    </button>
                    <button class="btn btn-primary view-full-gallery-btn" data-project-id="${project.id}">
                        <i class="fas fa-images"></i> View All Photos
                    </button>
                </div>
            </div>
        `;
        
        this.showModal(modal);
        
        // Add event listeners for client project buttons
        const contactManagerBtn = modal.querySelector('.contact-project-manager-btn');
        const viewGalleryBtn = modal.querySelector('.view-full-gallery-btn');
        
        if (contactManagerBtn) {
            contactManagerBtn.addEventListener('click', (e) => {
                const projectId = e.target.getAttribute('data-project-id');
                this.contactProjectManager(projectId);
            });
        }
        
        if (viewGalleryBtn) {
            viewGalleryBtn.addEventListener('click', (e) => {
                const projectId = e.target.getAttribute('data-project-id');
                this.viewFullGallery(projectId);
            });
        }
    }

    // Contact Project Manager
    contactProjectManager(projectId) {
        this.hideModal(document.getElementById('project-modal'));
        this.showToast('Project manager has been notified. They will contact you within 24 hours.', 'success');
    }

    // View Full Gallery
    viewFullGallery(projectId) {
        this.hideModal(document.getElementById('project-modal'));
        this.showToast('Full gallery feature coming soon. You will receive email updates with new photos.', 'info');
    }

    // Service Modal Content
    getServiceModalContent(serviceType) {
        const services = {
            'custom-home': {
                title: 'Custom Home Construction',
                description: 'Build your dream home from the ground up with our comprehensive custom home construction services.',
                features: [
                    'Personalized architectural design',
                    'Premium material selection',
                    'Energy-efficient construction',
                    'Smart home technology integration',
                    'Landscaping and outdoor spaces',
                    'Project management and timeline coordination'
                ],
                process: [
                    'Initial consultation and site evaluation',
                    'Design and architectural planning',
                    'Permit acquisition and approvals',
                    'Foundation and structural work',
                    'Interior and exterior finishing',
                    'Final walkthrough and handover'
                ],
                timeline: '8-12 months',
                price: 'Starting from $300 per sq ft'
            },
            'commercial': {
                title: 'Commercial Construction',
                description: 'Professional commercial construction services for offices, retail, and industrial spaces.',
                features: [
                    'Commercial-grade materials and systems',
                    'ADA compliance and safety standards',
                    'Flexible space design',
                    'Technology infrastructure planning',
                    'Parking and accessibility solutions',
                    'LEED certification options'
                ],
                process: [
                    'Site analysis and feasibility study',
                    'Commercial design and engineering',
                    'Zoning and permit coordination',
                    'Infrastructure and utilities',
                    'Construction and fit-out',
                    'Occupancy and compliance certification'
                ],
                timeline: '6-18 months',
                price: 'Custom pricing based on project scope'
            },
            'renovation': {
                title: 'Renovation & Remodeling',
                description: 'Transform your existing space with our comprehensive renovation and remodeling services.',
                features: [
                    'Kitchen and bathroom remodeling',
                    'Home additions and extensions',
                    'Interior design and space planning',
                    'Structural modifications',
                    'Modern system upgrades',
                    'Historic preservation options'
                ],
                process: [
                    'Space assessment and planning',
                    'Design development and material selection',
                    'Permit coordination (if required)',
                    'Demolition and preparation',
                    'Construction and installation',
                    'Final touches and cleanup'
                ],
                timeline: '4-8 months',
                price: 'Starting from $150 per sq ft'
            }
        };

        const service = services[serviceType];
        
        return `
            <div style="padding: 2rem;">
                <h2>${service.title}</h2>
                <p style="margin-bottom: 2rem; color: var(--text-light);">${service.description}</p>
                
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; margin-bottom: 2rem;">
                    <div>
                        <h3>Key Features</h3>
                        <ul style="list-style: none; padding: 0;">
                            ${service.features.map(feature => `
                                <li style="padding: 0.5rem 0; border-bottom: 1px solid #eee;">
                                    <i class="fas fa-check" style="color: var(--secondary-color); margin-right: 0.5rem;"></i>
                                    ${feature}
                                </li>
                            `).join('')}
                        </ul>
                    </div>
                    
                    <div>
                        <h3>Our Process</h3>
                        <ol style="padding-left: 1rem;">
                            ${service.process.map(step => `
                                <li style="padding: 0.25rem 0; color: var(--text-light);">${step}</li>
                            `).join('')}
                        </ol>
                    </div>
                </div>
                
                <div style="background: var(--bg-light); padding: 1.5rem; border-radius: 8px; margin-bottom: 2rem;">
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem;">
                        <div>
                            <h4>Timeline</h4>
                            <p style="font-size: 1.1rem; font-weight: 600; color: var(--secondary-color);">${service.timeline}</p>
                        </div>
                        <div>
                            <h4>Starting Price</h4>
                            <p style="font-size: 1.1rem; font-weight: 600; color: var(--accent-color);">${service.price}</p>
                        </div>
                    </div>
                </div>
                
                <button class="btn btn-primary request-service-quote-btn" data-service-type="${serviceType}" style="width: 100%;">
                    <i class="fas fa-calculator"></i> Request Free Quote
                </button>
            </div>
        `;
    }

    // Request Service Quote
    requestServiceQuote(serviceType) {
        this.hideModal(document.getElementById('service-modal'));
        
        // Navigate to contact page with service type in URL
        window.location.href = `contact.html?service=${serviceType}`;
    }

    // Modal Utilities
    showModal(modal) {
        modal.classList.remove('hidden');
        setTimeout(() => modal.classList.add('show'), 10);
        document.body.style.overflow = 'hidden';
    }

    hideModal(modal) {
        modal.classList.remove('show');
        setTimeout(() => {
            modal.classList.add('hidden');
            document.body.style.overflow = '';
        }, 300);
    }

    // Toast Notifications
    showToast(message, type = 'info') {
        const toastContainer = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `<p>${this.escapeHtml(message)}</p>`;
        
        toastContainer.appendChild(toast);
        
        // Show toast
        setTimeout(() => toast.classList.add('show'), 100);
        
        // Hide and remove toast
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.parentNode.removeChild(toast);
                }
            }, 300);
        }, 3000);
    }

    // Project Detail Helper Functions
    calculateProjectDuration(startDate, endDate) {
        if (!startDate || !endDate) return null;
        
        const start = new Date(startDate);
        const end = new Date(endDate);
        const diffTime = Math.abs(end - start);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays < 30) {
            return `${diffDays} days`;
        } else if (diffDays < 365) {
            const months = Math.round(diffDays / 30);
            return `${months} month${months > 1 ? 's' : ''}`;
        } else {
            const years = Math.floor(diffDays / 365);
            const remainingMonths = Math.round((diffDays % 365) / 30);
            if (remainingMonths === 0) {
                return `${years} year${years > 1 ? 's' : ''}`;
            } else {
                return `${years} year${years > 1 ? 's' : ''}, ${remainingMonths} month${remainingMonths > 1 ? 's' : ''}`;
            }
        }
    }

    getStatusColor(status) {
        const statusColors = {
            'Planning': '#6c757d',
            'In Progress': '#007bff',
            'Completed': '#28a745',
            'On Hold': '#ffc107',
            'Cancelled': '#dc3545'
        };
        return statusColors[status] || '#6c757d';
    }

    hasProjectSpecs(project) {
        return project.bedrooms || project.bathrooms || project.squareFootage;
    }

    hasLocationInfo(project) {
        return project.address || project.location || project.city || project.state || project.zipCode;
    }

    hasTeamInfo(project) {
        return project.contractor || project.architect || project.projectManager;
    }

    hasListingInfo(project) {
        return project.listingType || project.price || project.monthlyRent;
    }

    // Utility Functions
    formatNumber(num) {
        if (typeof num !== 'number') return num;
        return new Intl.NumberFormat().format(num);
    }

    formatDate(dateString) {
        if (!dateString) return '';
        return new Date(dateString).toLocaleDateString();
    }

    escapeHtml(text) {
        if (typeof text !== 'string') return text;
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, (m) => map[m]);
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Initialize the client app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.clientApp = new ClientApp();
});
