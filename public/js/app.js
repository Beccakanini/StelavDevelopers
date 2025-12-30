// Application State
let currentProject = null;
let projects = [];
let selectedFiles = [];
let isLoading = false;

// API Base URL
const API_BASE = '/admin/api';

// DOM Elements
const elements = {
    
    navTabs: document.querySelectorAll('.nav-tab'),
    tabContents: document.querySelectorAll('.tab-content'),
    projectsGrid: document.getElementById('projects-grid'),
    addProjectBtn: document.getElementById('add-project-btn'),
    statusFilter: document.getElementById('status-filter'),
    typeFilter: document.getElementById('type-filter'),
    galleryGrid: document.getElementById('gallery-grid'),
    galleryProjectFilter: document.getElementById('gallery-project-filter'),
    uploadForm: document.getElementById('upload-form'),
    projectSelect: document.getElementById('project-select'),
    fileUploadArea: document.getElementById('file-upload-area'),
    imageFiles: document.getElementById('image-files'),
    selectedFilesDiv: document.getElementById('selected-files'),
    uploadProgress: document.getElementById('upload-progress'),
    projectModal: document.getElementById('project-modal'),
    projectForm: document.getElementById('project-form'),
    modalTitle: document.getElementById('modal-title'),
    closeModal: document.getElementById('close-modal'),
    cancelBtn: document.getElementById('cancel-btn'),
    imageModal: document.getElementById('image-modal'),
    modalImage: document.getElementById('modal-image'),
    imageFilename: document.getElementById('image-filename'),
    deleteImageBtn: document.getElementById('delete-image-btn'),
    closeImageModal: document.getElementById('close-image-modal'),
    toastContainer: document.getElementById('toast-container'),
    imageUploadProject: document.getElementById('project-select'), 
    imageUploadInput: document.getElementById('image-files') 
};


// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
    
    initializeEventListeners();
    setupListingImageUpload();
    loadProjects();
});

// Event Listeners
function initializeEventListeners() {
   
    
    elements.navTabs.forEach(tab => {
        tab.addEventListener('click', () => switchTab(tab.dataset.tab));
    });
    
    if (elements.addProjectBtn) elements.addProjectBtn.addEventListener('click', () => openProjectModal());
    if (elements.projectForm) elements.projectForm.addEventListener('submit', handleProjectSubmit);
    if (elements.statusFilter) elements.statusFilter.addEventListener('change', filterProjects);
    if (elements.typeFilter) elements.typeFilter.addEventListener('change', filterProjects);
    if (elements.galleryProjectFilter) elements.galleryProjectFilter.addEventListener('change', loadGallery);
    if (elements.uploadForm) elements.uploadForm.addEventListener('submit', handleImageUpload);
    if (elements.fileUploadArea) {
        elements.fileUploadArea.addEventListener('click', () => elements.imageFiles.click());
        elements.fileUploadArea.addEventListener('dragover', handleDragOver);
        elements.fileUploadArea.addEventListener('drop', handleFileDrop);
    }
    if (elements.imageFiles) elements.imageFiles.addEventListener('change', handleFileSelect);
    if (elements.closeModal) elements.closeModal.addEventListener('click', closeProjectModal);
    if (elements.cancelBtn) elements.cancelBtn.addEventListener('click', closeProjectModal);
    if (elements.closeImageModal) elements.closeImageModal.addEventListener('click', closeImageModal);
    
    if (elements.projectModal) {
        elements.projectModal.addEventListener('click', (e) => {
            if (e.target === elements.projectModal) closeProjectModal();
        });
    }
    if (elements.imageModal) {
        elements.imageModal.addEventListener('click', (e) => {
            if (e.target === elements.imageModal) closeImageModal();
        });
    }
    
    
}

// Tab Management
function switchTab(tabName) {
    ;
    
    elements.navTabs.forEach(tab => {
        tab.classList.toggle('active', tab.dataset.tab === tabName);
    });
    
    elements.tabContents.forEach(content => {
        content.classList.toggle('active', content.id === `${tabName}-tab`);
    });
    
    if (tabName === 'gallery') {
        populateProjectSelectors();
        loadGallery();
    } else if (tabName === 'upload') {
        populateProjectSelectors();
    }
}

// API Functions
async function apiCall(endpoint, options = {}) {
    try {
        t}`, options.method || 'GET');
        const response = await fetch(`${API_BASE}${endpoint}`, {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        });
        
        s} ${response.statusText}`);
        
        if (!response.ok) {
            const errorText = await response.text();
            console.error(`❌ API Error ${response.status}:`, errorText);
            throw new Error(`HTTP ${response.status}: ${errorText}`);
        }
        
        const data = await response.json();
        = undefined ? data.success : 'No success field');
        return data;
    } catch (error) {
        console.error('❌ API call failed:', error);
        showToast('API call failed: ' + error.message, 'error');
        throw error;
    }
}

// Project Management
async function loadProjects() {
    if (isLoading) return;
    
    try {
        isLoading = true;
         response = await apiCall('/projects');
        projects = response.projects || response.data || response || [];
        ects`);
        
        // Load images for each project
        await loadProjectImages();
        
        renderProjects(projects);
        populateProjectSelectors();
        addProjectActionListeners();
    } catch (error) {
        console.error('❌ Failed to load projects:', error);
        showToast('Failed to load projects', 'error');
    } finally {
        isLoading = false;
    }
}

// Load images for all projects
async function loadProjectImages() {
    ts...');
    
    for (const project of projects) {
        try {
            project.name} (ID: ${project.id})`);
            
            // Try with project name first
            const projectName = sanitizeFolderName(project.name);
            const response = await fetch(`${API_BASE}/uploads/project/${projectName}`);
            
            if (response.ok) {
                const data = await response.json();
                if (data.success && data.files) {
                    project.images = data.files.map(file => ({
                        ...file,
                        // Ensure URL is correct
                        url: file.url || `/admin/api/uploads/serve/${data.folder || projectName}/${file.filename}`
                    }));
                    ages for ${project.name} (by name)`);
                    continue;
                }
            }
            
            // If not found by name, try with project ID
            t.name}: ${project.id}`);
            const fallbackResponse = await fetch(`${API_BASE}/uploads/project/${project.id}`);
            if (fallbackResponse.ok) {
                const fallbackData = await fallbackResponse.json();
                if (fallbackData.success && fallbackData.files) {
                    project.images = fallbackData.files.map(file => ({
                        ...file,
                        url: file.url || `/admin/api/uploads/serve/${fallbackData.folder || project.id}/${file.filename}`
                    }));
                    ngth} images for ${project.name} (using ID)`);
                } else {
                    project.images = [];
                    .name}`);
                }
            } else {
                project.images = [];
                project.name}`);
            }
        } catch (error) {
            console.error(`❌ Error loading images for ${project.name}:`, error);
            project.images = [];
        }
    }
    
    s');
}

// Render projects with images
function renderProjects(projectsToRender) {
    const grid = elements.projectsGrid;
    if (!grid) return;
    
    if (!projectsToRender || projectsToRender.length === 0) {
        grid.innerHTML = '<div class="text-center"><p>No projects found. Create your first project!</p></div>';
        return;
    }
    
    grid.innerHTML = projectsToRender.map(project => {
        // Get project images for preview
        const projectImages = project.images || [];
        const mainImage = project.listingImageUrl || (projectImages.length > 0 ? projectImages[0].url : null);
        
        return `
        <div class="project-card">
            <div class="project-header">
                <div>
                    <h3 class="project-title">${escapeHtml(project.name)}</h3>
                    <p class="project-type">${escapeHtml(project.type)}</p>
                </div>
                <span class="project-status status-${project.status ? project.status.toLowerCase().replace(' ', '-') : 'unknown'}">
                    ${escapeHtml(project.status || 'Unknown')}
                </span>
            </div>
            
            <p class="project-description">${escapeHtml(project.description || '')}</p>
            
            <div class="project-details">
                ${project.location ? `<div class="project-detail"><i class="fas fa-map-marker-alt"></i><span>${escapeHtml(project.location)}</span></div>` : ''}
                ${project.budget ? `<div class="project-detail"><i class="fas fa-dollar-sign"></i><span>$${formatNumber(project.budget)}</span></div>` : ''}
                ${projectImages.length > 0 ? `<div class="project-detail"><i class="fas fa-images"></i><span>${projectImages.length} image(s)</span></div>` : ''}
            </div>
            
            <!-- Image Preview Section -->
            ${mainImage ? `
            <div class="project-image-preview-section">
                <div class="project-main-image">
                    <img src="${mainImage}" 
                         alt="${escapeHtml(project.name)}" 
                         class="project-preview-img"
                         onerror="this.onerror=null; this.src='/admin/api/uploads/serve/${sanitizeFolderName(project.name)}/${project.images?.[0]?.filename || ''}';"
                         loading="lazy">
                    <div class="no-image-placeholder" style="display: none;">
                        <i class="fas fa-image"></i>
                        <span>Image not available</span>
                    </div>
                </div>
                
                ${projectImages.length > 1 ? `
                <div class="project-image-thumbnails">
                    ${projectImages.slice(0, 3).map((img, index) => `
                        <div class="image-thumbnail ${index === 0 ? 'active' : ''}">
                            <img src="${img.url}" 
                                 alt="Thumbnail ${index + 1}"
                                 onclick="this.closest('.project-card').querySelector('.project-preview-img').src='${img.url}'"
                                 loading="lazy">
                        </div>
                    `).join('')}
                    ${projectImages.length > 3 ? `
                        <div class="image-thumbnail more-images">
                            <span>+${projectImages.length - 3}</span>
                        </div>
                    ` : ''}
                </div>
                ` : ''}
            </div>
            ` : ''}
            
            <div class="project-actions">
                <button class="btn btn-primary btn-small" data-action="edit" data-project-id="${project.id}">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="btn btn-secondary btn-small" data-action="gallery" data-project-id="${project.id}">
                    <i class="fas fa-images"></i> Gallery (${projectImages.length})
                </button>
                <button class="btn btn-danger btn-small" data-action="delete" data-project-id="${project.id}">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </div>
        </div>
        `;
    }).join('');
}

function filterProjects() {
    const status = elements.statusFilter ? elements.statusFilter.value.toLowerCase() : '';
    const type = elements.typeFilter ? elements.typeFilter.value.toLowerCase() : '';
    
    let filtered = projects;
    
    if (status) {
        filtered = filtered.filter(p => p.status && p.status.toLowerCase() === status);
    }
    
    if (type) {
        filtered = filtered.filter(p => p.type && p.type.toLowerCase().includes(type));
    }
    
    renderProjects(filtered);
    addProjectActionListeners();
}

function addProjectActionListeners() {
    const projectButtons = document.querySelectorAll('[data-action]');
    projectButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            const action = e.target.closest('[data-action]').dataset.action;
            const projectId = e.target.closest('[data-action]').dataset.projectId;
            
            switch (action) {
                case 'edit':
                    editProject(projectId);
                    break;
                case 'gallery':
                    viewProjectGallery(projectId);
                    break;
                case 'delete':
                    deleteProject(projectId);
                    break;
            }
        });
    });
}

// Populate project selectors
function populateProjectSelectors() {
    .');
    
    const selectors = [
        elements.projectSelect, 
        elements.galleryProjectFilter,
        elements.imageUploadProject
    ];
    
    selectors.forEach((selector, index) => {
        if (!selector) {
            console.warn(`Selector ${index} is null`);
            return;
        }
        
        id}`);
        const currentValue = selector.value;
        selector.innerHTML = '<option value="">Select a project</option>';
        
        projects.forEach(project => {
            if (!project.id) return;
            const option = document.createElement('option');
            option.value = project.id;
            option.textContent = project.name || 'Unnamed Project';
            selector.appendChild(option);
        });
        
        if (currentValue) {
            selector.value = currentValue;
        }
    });
}

// Project Modal Management
function openProjectModal(project = null) {
    currentProject = project;
    
    if (project) {
        elements.modalTitle.textContent = 'Edit Project';
        fillProjectForm(project);
    } else {
        elements.modalTitle.textContent = 'Add New Project';
        elements.projectForm.reset();
        clearListingImagePreview();
    }
    
    showModal(elements.projectModal);
}

function fillProjectForm(project) {
    const form = elements.projectForm;
    if (!form) return;
    
    const fields = ['name', 'type', 'description', 'status', 'startDate', 'endDate', 
                    'budget', 'location', 'contractor', 'architect', 'clientId', 
                    'progress', 'listingType', 'bedrooms', 'bathrooms', 
                    'squareFootage', 'price', 'monthlyRent'];
    
    fields.forEach(field => {
        const input = form.querySelector(`[name="${field}"]`);
        if (input && project[field] !== undefined && project[field] !== null) {
            input.value = project[field];
        }
    });
    
    if (project.listingImageUrl) {
        showListingImagePreview(project.listingImageUrl);
    }
}

function closeProjectModal() {
    hideModal(elements.projectModal);
    currentProject = null;
}

// Project Submission

async function handleProjectSubmit(event) {
    event.preventDefault();
    if (!elements.projectForm) return;

    try {
        const form = event.target;
        const formData = new FormData(form);
        
        // First, save the project
        const projectData = Object.fromEntries(formData.entries());
        
        // Clean up empty values
        Object.keys(projectData).forEach(key => {
            if (projectData[key] === '') {
                projectData[key] = null;
            }
        });

        // Handle numeric fields
        const numericFields = ['budget', 'progress', 'bedrooms', 'bathrooms', 'squareFootage', 'price', 'monthlyRent'];
        numericFields.forEach(field => {
            if (projectData[field] !== null && projectData[field] !== undefined) {
                projectData[field] = parseFloat(projectData[field]) || null;
            }
        });

        projectData);

        let method = 'POST';
        let url = `${API_BASE}/projects`;
        
        if (currentProject && currentProject.id) {
            method = 'PUT';
            url = `${url}/${currentProject.id}`;
        }

        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(projectData)
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Project save failed: ${errorText}`);
        }

        const data = await response.json();
        st savedProject = data.project || data;
        const projectId = savedProject.id;
        
        // Handle listing image upload
        const listingImageInput = document.getElementById('project-listing-image');
        if (listingImageInput && listingImageInput.files.length > 0) {
            
            const imageFormData = new FormData();
            imageFormData.append('projectId', projectId);
            imageFormData.append('projectName', savedProject.name);
            imageFormData.append('images', listingImageInput.files[0]);
            
            try {
                const uploadResponse = await fetch(`${API_BASE}/uploads/upload`, {
                    method: 'POST',
                    body: imageFormData
                });
                
                if (uploadResponse.ok) {
                    const uploadData = await uploadResponse.json();
                    adData);
                    
                    // Update project with listing image URL
                    if (uploadData.files && uploadData.files[0]) {
                        await fetch(`${API_BASE}/projects/${projectId}`, {
                            method: 'PUT',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ listingImageUrl: uploadData.files[0].url })
                        });
                    }
                } else {
                    console.warn('⚠️ Listing image upload failed:', await uploadResponse.text());
                }
            } catch (uploadError) {
                console.error('❌ Listing image upload error:', uploadError);
            }
        }

        showToast('Project saved successfully!', 'success');
        loadProjects();
        closeProjectModal();
        form.reset();
        clearListingImagePreview();

    } catch (error) {
        console.error('❌ Project save error:', error);
        showToast('Error: ' + error.message, 'error');
    }
}

async function uploadListingImage(projectId, imageFile) {
    try {
        // Get project name
        const project = projects.find(p => p.id === projectId);
        if (!project) {
            console.error('Project not found for ID:', projectId);
            return;
        }
        
        const formData = new FormData();
        formData.append('projectId', projectId);
        formData.append('projectName', project.name); // Add project name
        
        formData.append('images', imageFile);
        
        oject:', project.name);
        
        const response = await fetch(`${API_BASE}/uploads/upload`, {
            method: 'POST',
            body: formData
        });

        if (!response.ok) {
            console.warn('Listing image upload failed:', await response.text());
            return;
        }

        const data = await response.json();
        );
        
        // Update project with listing image URL
        if (data.files && data.files[0]) {
            await fetch(`${API_BASE}/projects/${projectId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ listingImageUrl: data.files[0].url })
            });
        }
    } catch (error) {
        console.error('❌ Listing image upload error:', error);
    }
}

// Project Actions
async function editProject(projectId) {
    const project = projects.find(p => p.id === projectId);
    if (project) {
        openProjectModal(project);
    }
}

async function deleteProject(projectId) {
    if (!confirm('Are you sure you want to delete this project?')) {
        return;
    }
    
    try {
        await apiCall(`/projects/${projectId}`, { method: 'DELETE' });
        showToast('Project deleted successfully', 'success');
        loadProjects();
    } catch (error) {
        showToast('Failed to delete project', 'error');
    }
}

function viewProjectGallery(projectId) {
    const project = projects.find(p => p.id === projectId);
    if (project) {
        switchTab('gallery');
        elements.galleryProjectFilter.value = projectId;
        loadGallery();
    }
}

// File Upload Management
function handleDragOver(e) {
    e.preventDefault();
    e.stopPropagation();
    if (elements.fileUploadArea) {
        elements.fileUploadArea.style.borderColor = '#2980b9';
    }
}

function handleFileDrop(e) {
    e.preventDefault();
    e.stopPropagation();
    if (elements.fileUploadArea) {
        elements.fileUploadArea.style.borderColor = '#3498db';
    }
    
    const files = Array.from(e.dataTransfer.files);
    updateSelectedFiles(files);
}

function handleFileSelect(e) {
    const files = Array.from(e.target.files);
    updateSelectedFiles(files);
}

function updateSelectedFiles(files) {
    selectedFiles = files.filter(file => file.type.startsWith('image/'));
    
    if (!elements.selectedFilesDiv) return;
    
    elements.selectedFilesDiv.innerHTML = selectedFiles.map((file, index) => `
        <div class="file-item">
            <span>${escapeHtml(file.name)} (${formatFileSize(file.size)})</span>
            <button type="button" data-action="remove-file" data-file-index="${index}" class="btn btn-danger btn-small">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `).join('');
    
    const removeButtons = elements.selectedFilesDiv.querySelectorAll('[data-action="remove-file"]');
    removeButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            const index = parseInt(e.target.closest('[data-file-index]').dataset.fileIndex);
            removeFile(index);
        });
    });
    
    const dt = new DataTransfer();
    selectedFiles.forEach(file => dt.items.add(file));
    if (elements.imageFiles) {
        elements.imageFiles.files = dt.files;
    }
}

function removeFile(index) {
    selectedFiles.splice(index, 1);
    updateSelectedFiles(selectedFiles);
}

// Image Upload Handler
async function handleImageUpload(event) {
    event.preventDefault();
    
    ..');
    
    if (!elements.imageUploadProject) {
        showToast('Upload project selector not found', 'error');
        return;
    }
    
    const projectId = elements.imageUploadProject.value;
    );
    
    if (!projectId) {
        showToast('Please select a project', 'error');
        return;
    }
    
    const files = selectedFiles.length > 0 ? selectedFiles : 
                 (elements.imageFiles ? Array.from(elements.imageFiles.files) : []);
    
    ;
    
    if (files.length === 0) {
        showToast('Please select at least one image', 'error');
        return;
    }
    
    // Get project details
    const project = projects.find(p => p.id.toString() === projectId);
    if (!project) {
        showToast('Project not found', 'error');
        return;
    }
    
    name);
    
    const formData = new FormData();
    formData.append('projectId', projectId);
    formData.append('projectName', project.name);
    
    files.forEach(file => {
        formData.append('images', file);
    });
    
    try {
        showUploadProgress();
        
        oads/upload`);
        
        const response = await fetch(`${API_BASE}/uploads/upload`, {
            method: 'POST',
            body: formData
        });
        
        se.status);
        
        if (!response.ok) {
            const errorText = await response.text();
            console.error('Upload error:', errorText);
            let errorData;
            try {
                errorData = JSON.parse(errorText);
            } catch (e) {
                errorData = { error: errorText };
            }
            throw new Error(errorData.error || `Upload failed: ${response.status}`);
        }
        
        const data = await response.json();
        owToast(`Successfully uploaded ${files.length} image(s)`, 'success');
        
        // Clear files
        selectedFiles = [];
        if (elements.imageFiles) elements.imageFiles.value = '';
        if (elements.selectedFilesDiv) elements.selectedFilesDiv.innerHTML = '';
        
        // Refresh gallery if we're on the gallery tab
        if (document.querySelector('#gallery-tab')?.classList.contains('active')) {
            await loadGallery();
        }
        
        // Refresh projects to show new images
        loadProjects();
        
    } catch (error) {
        console.error('❌ Upload error:', error);
        showToast(`Upload failed: ${error.message}`, 'error');
    } finally {
        hideUploadProgress();
    }
}

function showUploadProgress() {
    if (elements.uploadProgress) {
        elements.uploadProgress.classList.remove('hidden');
    }
}

function hideUploadProgress() {
    if (elements.uploadProgress) {
        elements.uploadProgress.classList.add('hidden');
    }
}

// Gallery Management
async function loadGallery() {
    if (!elements.galleryGrid || !elements.galleryProjectFilter) return;
    
    const projectId = elements.galleryProjectFilter.value;
    
    if (!projectId) {
        elements.galleryGrid.innerHTML = '<div class="text-center"><p>Please select a project to view images</p></div>';
        return;
    }
    
    try {
        D: ${projectId}`);
        
        // Get project details
        const project = projects.find(p => p.id.toString() === projectId);
        if (!project) {
            throw new Error('Project not found');
        }
        
        / Try to load using project name first
        let response = await fetch(`${API_BASE}/uploads/project/${encodeURIComponent(project.name)}`);
        
        // If not found with project name, try with project ID as fallback
        if (!response.ok) {
            tId}`);
            response = await fetch(`${API_BASE}/uploads/project/${projectId}`);
        }
        
        if (!response.ok) {
            throw new Error(`Failed to load gallery: ${response.status}`);
        }
        
        const data = await response.json();
         (data.success && data.files && data.files.length > 0) {
            renderGallery(data.files, data.folder || projectId);
        } else {
            elements.galleryGrid.innerHTML = `
                <div class="text-center" style="grid-column: 1/-1">
                    <p>No images found for "${project.name}".</p>
                    <p class="text-muted">Upload images using the Upload tab.</p>
                </div>`;
        }
    } catch (error) {
        console.error('❌ Gallery load error:', error);
        elements.galleryGrid.innerHTML = `
            <div class="text-center" style="grid-column: 1/-1">
                <p>Error loading gallery: ${error.message}</p>
                <p class="text-muted">Please try again.</p>
            </div>`;
    }
}

function renderGallery(files, folderName) {
    if (!elements.galleryGrid) return;
    
    elements.galleryGrid.innerHTML = files.map(file => {
        const imageUrl = file.url || `/admin/api/uploads/serve/${folderName}/${file.filename}`;
        return `
        <div class="gallery-item" 
             data-action="open-image" 
             data-image-url="${escapeHtml(imageUrl)}" 
             data-filename="${escapeHtml(file.filename)}"
             data-folder="${folderName}">
                
            <img src="${imageUrl}" 
                 alt="${escapeHtml(file.filename)}" 
                 loading="lazy"
                 onerror="s.style.opacity='0.5'; this.src='/admin/api/uploads/serve/${folderName}/${file.filename}'">
            <div class="gallery-item-info">
                <p class="gallery-item-name">${escapeHtml(file.filename)}</p>
                <p class="gallery-item-size">${formatFileSize(file.size)}</p>
            </div>
        </div>
        `;
    }).join('');
    
    const galleryItems = elements.galleryGrid.querySelectorAll('[data-action="open-image"]');
    galleryItems.forEach(item => {
        item.addEventListener('click', () => {
            const imageUrl = item.dataset.imageUrl;
            const filename = item.dataset.filename;
            const folder = item.dataset.folder;
            openImageModal(imageUrl, filename, folder);
        });
    });
}

// Image Modal Functions
function openImageModal(imageUrl, filename, folder) {
    if (!elements.imageModal || !elements.modalImage) return;
    
    elements.modalImage.src = imageUrl;
    elements.imageFilename.textContent = filename;
    elements.deleteImageBtn.onclick = () => deleteImage(filename, folder);
    showModal(elements.imageModal);
}

async function deleteImage(filename, folder) {
    if (!confirm('Are you sure you want to delete this image?')) {
        return;
    }
    
    try {
        const encodedFilename = encodeURIComponent(filename);
        await apiCall(`/uploads/delete/${folder}/${encodedFilename}`, { 
            method: 'DELETE' 
        });
        
        showToast('Image deleted successfully', 'success');
        loadGallery();
        closeImageModal();
        
    } catch (error) {
        showToast('Failed to delete image: ' + error.message, 'error');
    }
}

function closeImageModal() {
    if (!elements.imageModal) return;
    hideModal(elements.imageModal);
    if (elements.modalImage) elements.modalImage.src = '';
}

// Modal Utilities
function showModal(modal) {
    if (!modal) return;
    modal.classList.remove('hidden');
    setTimeout(() => modal.classList.add('show'), 10);
}

function hideModal(modal) {
    if (!modal) return;
    modal.classList.remove('show');
    setTimeout(() => modal.classList.add('hidden'), 300);
}

// Toast Notifications
function showToast(message, type = 'info') {
    if (!elements.toastContainer) {
        
    }
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<p>${escapeHtml(message)}</p>`;
    
    elements.toastContainer.appendChild(toast);
    
    setTimeout(() => toast.classList.add('show'), 100);
    
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 300);
    }, 3000);
}

// Listing Image Upload Management
function setupListingImageUpload() {
    const listingImageUpload = document.getElementById('listing-image-upload');
    const listingImageInput = document.getElementById('project-listing-image');
    const removeListingImageBtn = document.getElementById('remove-listing-image');
    
    if (!listingImageUpload || !listingImageInput) return;
    
    listingImageUpload.addEventListener('click', () => {
        listingImageInput.click();
    });
    
    listingImageInput.addEventListener('change', (e) => {
        handleListingImageSelect(e.target.files[0]);
    });
    
    listingImageUpload.addEventListener('dragover', (e) => {
        e.preventDefault();
        listingImageUpload.style.borderColor = '#2980b9';
    });
    
    listingImageUpload.addEventListener('dragleave', () => {
        listingImageUpload.style.borderColor = '';
    });
    
    listingImageUpload.addEventListener('drop', (e) => {
        e.preventDefault();
        listingImageUpload.style.borderColor = '';
        const files = Array.from(e.dataTransfer.files);
        const imageFile = files.find(file => file.type.startsWith('image/'));
        if (imageFile) {
            handleListingImageSelect(imageFile);
        }
    });
    
    if (removeListingImageBtn) {
        removeListingImageBtn.addEventListener('click', () => {
            clearListingImagePreview();
        });
    }
}

function handleListingImageSelect(file) {
    if (!file || !file.type.startsWith('image/')) {
        showToast('Please select a valid image file', 'warning');
        return;
    }
    
    if (file.size > 5 * 1024 * 1024) {
        showToast('Image size should be less than 5MB', 'warning');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = (e) => {
        showListingImagePreview(e.target.result);
    };
    reader.readAsDataURL(file);
}

function showListingImagePreview(imageSrc) {
    const listingImagePreview = document.getElementById('listing-image-preview');
    const listingPreviewImg = document.getElementById('listing-preview-img');
    
    if (listingImagePreview && listingPreviewImg) {
        listingPreviewImg.src = imageSrc;
        listingImagePreview.classList.remove('hidden');
    }
}

function clearListingImagePreview() {
    const listingImageInput = document.getElementById('project-listing-image');
    const listingImagePreview = document.getElementById('listing-image-preview');
    const listingPreviewImg = document.getElementById('listing-preview-img');
    
    if (listingImageInput) listingImageInput.value = '';
    if (listingPreviewImg) listingPreviewImg.src = '';
    if (listingImagePreview) listingImagePreview.classList.add('hidden');
}

// Utility Functions
function escapeHtml(text) {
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

function formatNumber(num) {
    if (!num) return '0';
    return new Intl.NumberFormat().format(num);
}

function formatFileSize(bytes) {
    if (!bytes) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function sanitizeFolderName(name) {
    if (!name || typeof name !== 'string') return 'project';
    
    let sanitized = name.toLowerCase();
    sanitized = sanitized.replace(/\s+/g, '-');
    sanitized = sanitized.replace(/[^a-z0-9-]/g, '');
    sanitized = sanitized.replace(/--+/g, '-');
    sanitized = sanitized.replace(/^-+|-+$/g, '');
    sanitized = sanitized.substring(0, 50);
    
    if (!sanitized) sanitized = 'project';
    
    return sanitized;
}