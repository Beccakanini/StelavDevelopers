document.addEventListener("DOMContentLoaded", function() {
    
    fetchPortfolioProjects();
    setupPortfolioFilters();
    setupModalEvents();
});

let allProjects = [];
let currentCarouselIndex = 0;
let currentProjectImages = [];

function setupModalEvents() {
    console.log("🔧 Setting up modal events...");
    
    // Close modal when clicking X button
    document.addEventListener('click', function(e) {
        if (e.target.matches('[data-modal-close]') || e.target.closest('[data-modal-close]')) {
            
            closeProjectModal();
        }
    });
    
    // Close modal when clicking outside
    document.getElementById('projectModal')?.addEventListener('click', function(e) {
        if (e.target === this) {
            
            closeProjectModal();
        }
    });
    
    // Close modal with ESC key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && document.getElementById('projectModal')?.style.display === 'block') {
            
            closeProjectModal();
        }
    });
    
    // Setup carousel navigation
    document.querySelector('.carousel-prev')?.addEventListener('click', prevSlide);
    document.querySelector('.carousel-next')?.addEventListener('click', nextSlide);
    
    
}

async function fetchPortfolioProjects() {
    const container = document.getElementById("portfolio-container");
    if (!container) {
        console.error("❌Portfolio container not found");
        return;
    }

    container.innerHTML = `<div class="col-12 text-center py-5">
        <div class="spinner-border text-theme" role="status"></div>
        <p class="mt-2">Loading projects...</p>
    </div>`;

    try {
        
        const response = await fetch("/admin/api/projects");
        const data = await response.json();

        
        if (!data.success || !Array.isArray(data.projects)) {
            container.innerHTML = '<div class="col-12 text-center"><p>No projects available.</p></div>';
            return;
        }

        allProjects = data.projects;
        
        await loadProjectImagesForPortfolio();
        renderPortfolioCards();

    } catch (error) {
        console.error("❌ Error fetching projects:", error);
        container.innerHTML = '<div class="col-12 text-center"><p>Failed to load projects.</p></div>';
    }
}

async function loadProjectImagesForPortfolio() {
    
    const imagePromises = allProjects.map(async (project) => {
        try {
            const sanitizedProjectName = sanitizeFolderName(project.name);
            console.log(`🔍 Looking for images: ${project.name} -> ${sanitizedProjectName}`);
            
            // Try with sanitized project name
            let response = await fetch(`/admin/api/uploads/project/${sanitizedProjectName}`);
            
            if (!response.ok) {
                // Try with original name
                response = await fetch(`/admin/api/uploads/project/${encodeURIComponent(project.name)}`);
            }
            
            if (response.ok) {
                const data = await response.json();
                console.log(`✅ Found images for ${project.name}:`, data.files?.length || 0);
                
                if (data.success && data.files && data.files.length > 0) {
                    project.images = data.files.map(file => ({
                        url: file.url || `/admin/api/uploads/serve/${data.folder || sanitizedProjectName}/${file.filename}`,
                        filename: file.filename
                    }));
                    project.mainImage = project.images[0]?.url;
                    return;
                }
            }
            
            // If not found, try with project ID
            console.log(`🔄 Trying project ID for ${project.name}: ${project.id}`);
            const fallbackResponse = await fetch(`/admin/api/uploads/project/${project.id}`);
            
            if (fallbackResponse.ok) {
                const fallbackData = await fallbackResponse.json();
                
                if (fallbackData.success && fallbackData.files && fallbackData.files.length > 0) {
                    project.images = fallbackData.files.map(file => ({
                        url: file.url || `/admin/api/uploads/serve/${fallbackData.folder || project.id}/${file.filename}`,
                        filename: file.filename
                    }));
                    project.mainImage = project.images[0]?.url;
                    
                } else {
                    project.images = [];
                    project.mainImage = null;
                    
                }
            } else {
                project.images = [];
                project.mainImage = null;
                
            }
            
        } catch (error) {
            console.error(`❌ Error loading images for ${project.name}:`, error);
            project.images = [];
            project.mainImage = null;
        }
    });
    
    await Promise.all(imagePromises);

}

function renderPortfolioCards() {
    const container = document.getElementById("portfolio-container");
    if (!container) return;
    
    container.innerHTML = "";
    
    allProjects.forEach(project => {
        const col = document.createElement("div");
        const statusClass = normalizeStatus(project.status);
        
        col.className = `col-lg-4 col-md-6 col-sm-12 portfolio-item ${statusClass} wow fadeInUp`;
        
        let imageUrl = getBestImageForProject(project);
        if (!imageUrl) {
            imageUrl = project.listingImageUrl || `/admin/api/uploads/serve/${sanitizeFolderName(project.name)}/default.jpg`;
        }
        
        // Make sure project ID is properly escaped
        const projectId = escapeHtml(project.id);
        const projectName = escapeHtml(project.name);
        
        col.innerHTML = `
            <div class="portfolio-card h-100">
                <div class="portfolio-img position-relative overflow-hidden">
                    <img src="${imageUrl}" 
                         alt="${projectName}" 
                         class="img-fluid w-100 portfolio-main-image"
                         loading="lazy"
                         style="height: 250px; object-fit: cover; cursor: pointer;"
                         data-project-id="${projectId}">
                    <span class="status-badge position-absolute ${statusClass.toLowerCase()}">
                        ${statusClass}
                    </span>
                </div>
                
                <div class="portfolio-content p-3">
                    <h4 class="mb-2">${projectName}</h4>
                    <p class="project-type text-muted mb-2">
                        <i class="fas fa-building me-1"></i>${escapeHtml(project.type || "Project")}
                    </p>
                    <p class="project-location mb-3">
                        <i class="fas fa-map-marker-alt me-1"></i>
                        ${escapeHtml(project.location || "Location not specified")}
                    </p>
                    
                    <p class="project-description mb-3" style="font-size: 0.9rem; color: #555;">
                        ${escapeHtml(project.description?.slice(0, 100) || "")}${project.description?.length > 100 ? '...' : ''}
                    </p>
                    
                    <button class="btn btn-theme btn-sm w-100 view-project-btn" 
                            data-project-id="${projectId}">
                        <i class="fas fa-eye me-1"></i> View Project
                    </button>
                </div>
            </div>
        `;
        
        container.appendChild(col);
    });
    
    // Add click handlers to all view project buttons
    document.querySelectorAll('.view-project-btn').forEach(button => {
        button.addEventListener('click', function(e) {
            e.stopPropagation();
            const projectId = this.getAttribute('data-project-id');
            
            openProjectModal(projectId);
        });
    });
    
    // Add click handlers to portfolio images
    document.querySelectorAll('.portfolio-main-image').forEach(img => {
        img.addEventListener('click', function(e) {
            e.stopPropagation();
            const projectId = this.getAttribute('data-project-id');
            
            openProjectModal(projectId);
        });
    });
    
    if (typeof WOW === 'function') {
        new WOW().init();
    }
    
    
}

function openProjectModal(projectId) {
    
    
    const project = allProjects.find(p => p.id === projectId);
    if (!project) {
        console.error("❌ Project not found:", projectId);
        return;
    }
    
    
    // Update modal title
    document.getElementById('projectModalTitle').textContent = project.name;
    document.getElementById('modalProjectName').textContent = project.name;
    
    // Update description
    document.getElementById('modalProjectDescription').textContent = project.description || 'No description available.';
    
    // Update details
    document.getElementById('modalStartDate').textContent = formatDate(project.startDate) || '-';
    document.getElementById('modalEndDate').textContent = formatDate(project.endDate) || '-';
    document.getElementById('modalContractor').textContent = project.contractor || 'Not specified';
    document.getElementById('modalArchitect').textContent = project.architect || 'Not specified';
    document.getElementById('modalLocation').textContent = project.location || 'Not specified';
    document.getElementById('modalStatus').textContent = project.status || 'Not specified';
    
    // Update booking links
    const bookingLinks = document.getElementById('bookingLinks');
    const airbnbLink = document.getElementById('airbnbLink');
    const bookingComLink = document.getElementById('bookingComLink');
    
    if (project.airbnbUrl || project.bookingComUrl) {
        bookingLinks.style.display = 'block';
        if (project.airbnbUrl) {
            airbnbLink.href = project.airbnbUrl;
            airbnbLink.style.display = 'block';
        } else {
            airbnbLink.style.display = 'none';
        }
        if (project.bookingComUrl) {
            bookingComLink.href = project.bookingComUrl;
            bookingComLink.style.display = 'block';
        } else {
            bookingComLink.style.display = 'none';
        }
    } else {
        bookingLinks.style.display = 'none';
    }
    
    // Update full details link
    document.getElementById('viewDetailsLink').href = `properties.html?id=${project.id}`;
    
    // Load images into carousel
    loadProjectImagesToCarousel(project);
    
    // Show modal
    const modal = document.getElementById('projectModal');
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
    
   
}

function loadProjectImagesToCarousel(project) {
    const carouselInner = document.getElementById('projectCarouselInner');
    if (!carouselInner) return;
    
    carouselInner.innerHTML = '';
    currentCarouselIndex = 0;
    currentProjectImages = project.images || [];
    
    console.log(`📸 Loading ${currentProjectImages.length} images to carousel`);
    
    if (currentProjectImages.length === 0) {
        console.log(`⚠️ No images, showing placeholder`);
        carouselInner.innerHTML = `
            <div class="carousel-item active" style="display: block;">
                <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='400' viewBox='0 0 800 400'%3E%3Crect width='800' height='400' fill='%23f8f9fa'/%3E%3Ctext x='50%25' y='50%25' font-family='Arial' font-size='20' text-anchor='middle' dy='.3em' fill='%236c757d'%3ENo images available%3C/text%3E%3C/svg%3E" 
                     class="d-block w-100" 
                     alt="No images"
                     style="height: 400px; object-fit: cover; border-radius: 8px;">
            </div>
        `;
        updateCarouselButtons(0);
        return;
    }
    
    // Create carousel items for each image
    currentProjectImages.forEach((image, index) => {
        const carouselItem = document.createElement('div');
        carouselItem.className = `carousel-item ${index === 0 ? 'active' : ''}`;
        carouselItem.style.display = index === 0 ? 'block' : 'none';
        carouselItem.innerHTML = `
            <img src="${image.url}" 
                 class="d-block w-100" 
                 alt="${project.name} - Image ${index + 1}"
                 style="height: 400px; object-fit: cover; border-radius: 8px;"
                 onerror="this.onerror=null; this.src='data:image/svg+xml,%3Csvg xmlns=\"http://www.w3.org/2000/svg\" width=\"800\" height=\"400\" viewBox=\"0 0 800 400\"%3E%3Crect width=\"800\" height=\"400\" fill=\"%23f8f9fa\"/%3E%3Ctext x=\"50%25\" y=\"50%25\" font-family=\"Arial\" font-size=\"20\" text-anchor=\"middle\" dy=\".3em\" fill=\"%236c757d\"%3EImage not available%3C/text%3E%3C/svg%3E'">
        `;
        carouselInner.appendChild(carouselItem);
    });
    
    updateCarouselButtons(currentProjectImages.length);
}

function prevSlide() {
    const items = document.querySelectorAll('.carousel-item');
    if (items.length <= 1) return;
    
    items[currentCarouselIndex].style.display = 'none';
    items[currentCarouselIndex].classList.remove('active');
    
    currentCarouselIndex = (currentCarouselIndex - 1 + items.length) % items.length;
    
    items[currentCarouselIndex].style.display = 'block';
    items[currentCarouselIndex].classList.add('active');
}

function nextSlide() {
    const items = document.querySelectorAll('.carousel-item');
    if (items.length <= 1) return;
    
    items[currentCarouselIndex].style.display = 'none';
    items[currentCarouselIndex].classList.remove('active');
    
    currentCarouselIndex = (currentCarouselIndex + 1) % items.length;
    
    items[currentCarouselIndex].style.display = 'block';
    items[currentCarouselIndex].classList.add('active');
}

function updateCarouselButtons(totalImages) {
    const prevBtn = document.querySelector('.carousel-prev');
    const nextBtn = document.querySelector('.carousel-next');
    
    if (totalImages <= 1) {
        if (prevBtn) prevBtn.style.display = 'none';
        if (nextBtn) nextBtn.style.display = 'none';
    } else {
        if (prevBtn) prevBtn.style.display = 'block';
        if (nextBtn) nextBtn.style.display = 'block';
    }
}

function closeProjectModal() {
    
    const modal = document.getElementById('projectModal');
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
        
    }
}

// Utility functions
function normalizeStatus(status = "") {
    if (!status) return "Completed";
    const value = status.toLowerCase();
    if (value === "completed") return "Completed";
    if (value === "in progress") return "Running";
    if (value === "planning") return "Upcoming";
    return "Completed";
}

function getBestImageForProject(project) {
    if (project.mainImage) return project.mainImage;
    if (project.images && project.images.length > 0) return project.images[0].url;
    if (project.listingImageUrl) return project.listingImageUrl;
    return null;
}

function formatDate(dateString) {
    if (!dateString) return null;
    try {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    } catch (e) {
        return dateString;
    }
}

function sanitizeFolderName(name) {
    if (!name || typeof name !== 'string') return 'project';
    let sanitized = name.toLowerCase();
    sanitized = sanitized.replace(/\s+/g, '-');
    sanitized = sanitized.replace(/[^a-z0-9-]/g, '');
    sanitized = sanitized.replace(/--+/g, '-');
    sanitized = sanitized.replace(/^-+|-+$/g, '');
    sanitized = sanitized.substring(0, 50);
    return sanitized || 'project';
}

function escapeHtml(text) {
    if (typeof text !== 'string') return text;
    const map = {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'};
    return text.replace(/[&<>"']/g, m => map[m]);
}

/* ================= FILTERING ================= */
function setupPortfolioFilters() {
    const filters = document.querySelectorAll("#portfolio-flters li");
    filters.forEach(filter => {
        filter.addEventListener("click", function(e) {
            e.preventDefault();
            const filterValue = this.getAttribute("data-filter");
            
            // Active tab styling
            filters.forEach(f => f.classList.remove("filter-active"));
            this.classList.add("filter-active");
            
            filterProjects(filterValue);
        });
    });
}

function filterProjects(filterValue) {
    const items = document.querySelectorAll(".portfolio-item");
    items.forEach(item => {
        if (filterValue === "*" || item.classList.contains(filterValue.replace(".", ""))) {
            item.style.display = "block";
            setTimeout(() => item.style.opacity = "1", 10);
        } else {
            item.style.display = "none";
            item.style.opacity = "0";
        }
    });
}

// Add CSS styles dynamically
const portfolioStyles = document.createElement('style');
portfolioStyles.textContent = `
    /* Modal Styles */
    #projectModal {
        display: none;
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.7);
        z-index: 9999;
        overflow-y: auto;
        animation: fadeIn 0.3s ease;
    }

    @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
    }

    .modal-content {
        background: white;
        margin: 30px auto;
        max-width: 900px;
        border-radius: 15px;
        position: relative;
        animation: slideDown 0.3s ease;
    }

    @keyframes slideDown {
        from { transform: translateY(-30px); opacity: 0; }
        to { transform: translateY(0); opacity: 1; }
    }

    .modal-header {
        background: #001845;
        color: white;
        padding: 20px 30px;
        border-radius: 15px 15px 0 0;
        display: flex;
        justify-content: space-between;
        align-items: center;
    }

    .modal-title {
        margin: 0;
        font-size: 1.5rem;
        font-weight: 600;
    }

    .close-btn {
        background: none;
        border: none;
        color: white;
        font-size: 28px;
        cursor: pointer;
        line-height: 1;
        padding: 0;
        width: 30px;
        height: 30px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 50%;
        transition: 0.3s;
    }

    .close-btn:hover {
        background: rgba(255,255,255,0.2);
    }

    .modal-body {
        padding: 30px;
        max-height: 70vh;
        overflow-y: auto;
    }

    .modal-footer {
        padding: 20px 30px;
        border-top: 1px solid #dee2e6;
        display: flex;
        justify-content: flex-end;
        gap: 10px;
    }

    /* Simple carousel */
    .carousel {
        position: relative;
        margin-bottom: 30px;
    }

    .carousel-inner {
        position: relative;
        overflow: hidden;
        border-radius: 8px;
    }

    .carousel-item {
        display: none;
    }

    .carousel-item.active {
        display: block;
    }

    .carousel-prev,
    .carousel-next {
        position: absolute;
        top: 50%;
        transform: translateY(-50%);
        background: rgba(0,0,0,0.5);
        color: white;
        border: none;
        width: 40px;
        height: 40px;
        border-radius: 50%;
        cursor: pointer;
        font-size: 20px;
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10;
        transition: background 0.3s;
    }

    .carousel-prev:hover,
    .carousel-next:hover {
        background: rgba(0,0,0,0.7);
    }

    .carousel-prev {
        left: 15px;
    }

    .carousel-next {
        right: 15px;
    }

    /* Detail boxes */
    .detail-box {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 12px;
        background: #f8f9fa;
        border-radius: 8px;
        height: 100%;
    }

    .detail-box i {
        font-size: 20px;
        width: 40px;
        height: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: white;
        border-radius: 8px;
        box-shadow: 0 3px 10px rgba(0,0,0,0.08);
        color: #fb8500;
    }

    .detail-box small {
        color: #666;
        font-size: 12px;
        display: block;
        margin-bottom: 2px;
    }

    .detail-box p {
        font-size: 14px;
        margin: 0;
        font-weight: 600;
        color: #333;
    }

    /* Button styles */
    .btn-secondary {
        background: #6c757d;
        color: white;
        border: none;
        padding: 8px 20px;
        border-radius: 6px;
        cursor: pointer;
        transition: 0.3s;
    }

    .btn-secondary:hover {
        background: #5a6268;
    }

    .btn-primary {
        background: #001845;
        color: white;
        border: none;
        padding: 8px 20px;
        border-radius: 6px;
        cursor: pointer;
        text-decoration: none;
        display: inline-flex;
        align-items: center;
        transition: 0.3s;
    }

    .btn-primary:hover {
        background: #001030;
        color: white;
        text-decoration: none;
    }

    /* Responsive */
    @media (max-width: 768px) {
        .modal-content {
            margin: 10px;
            width: calc(100% - 20px);
        }
        
        .carousel-prev,
        .carousel-next {
            width: 35px;
            height: 35px;
        }
        
        .modal-body {
            padding: 20px;
        }
        
        .detail-box {
            padding: 8px;
        }
    }
`;
document.head.appendChild(portfolioStyles);

console.log("✅ Portfolio script loaded successfully");