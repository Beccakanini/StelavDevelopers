// Property Details Page JavaScript
class PropertyDetailsManager {
    constructor() {
        this.currentProperty = null;
        this.currentImageIndex = 0;
        this.currentGallery = [];
        this.init();
    }

    init() {
        this.loadPropertyDetails();
        this.setupEventListeners();
    }

    async loadPropertyDetails() {
        // Get property ID from URL parameters
        const urlParams = new URLSearchParams(window.location.search);
        const propertyId = urlParams.get('id');

        if (!propertyId) {
            this.showError('Property ID not found');
            return;
        }

        try {
            // Fetch property details from API
            const response = await fetch(`/api/projects/${propertyId}`);
            if (!response.ok) {
                throw new Error('Property not found');
            }

            const apiResponse = await response.json();
            // Handle both direct property and wrapped project response
            this.currentProperty = apiResponse.project || apiResponse;
            this.renderPropertyDetails();
        } catch (error) {
            console.error('Error loading property:', error);
            this.showError('Failed to load property details');
        }
    }

    renderPropertyDetails() {
        const property = this.currentProperty;
        
        // Update page title
        document.title = `${property.name} - STELAV DEVELOPERS`;
        
        // Update hero section
        document.getElementById('property-title').textContent = property.name;
        document.getElementById('property-location').textContent = property.location || 'Location Available Upon Request';

        // Load property images first to get the first image for hero
        this.loadPropertyImages();
        
        // Show type-specific content
        this.showPropertyTypeContent();
    }

    async loadPropertyImages() {
        const imagesGrid = document.getElementById('property-images-grid');
        imagesGrid.innerHTML = '<p class="loading-images">Loading property images...</p>';

        try {
            // Get images directly from S3 via uploads API
            const response = await fetch(`/api/uploads/project/${this.currentProperty.id}`);
            if (!response.ok) {
                throw new Error('Failed to load images');
            }

            const imageData = await response.json();
            const images = imageData.files || [];
            
            // Update main hero image with first S3 image
            this.updateMainHeroImage(images);
            
            if (images.length === 0) {
                imagesGrid.innerHTML = '<p class="no-images">No property images available at this time.</p>';
                return;
            }

            imagesGrid.innerHTML = '';
            images.forEach((file, index) => {
                const imageDiv = document.createElement('div');
                imageDiv.className = 'property-image-item';
                imageDiv.innerHTML = `
                    <img src="${file.url}" alt="Property Image ${index + 1}" onclick="propertyDetails.openImageModal(${index}, 'property')">
                `;
                imagesGrid.appendChild(imageDiv);
            });

            // Store images for modal gallery
            this.propertyImages = images.map(file => file.url);
        } catch (error) {
            console.error('Error loading property images:', error);
            imagesGrid.innerHTML = '<p class="no-images">Unable to load property images at this time.</p>';
            // Fallback to placeholder for main image
            this.updateMainHeroImage([]);
        }
    }

    updateMainHeroImage(images) {
        const mainImg = document.getElementById('main-property-img');
        if (images.length > 0) {
            mainImg.src = images[0].url;
            mainImg.alt = this.currentProperty.name;
        } else {
            mainImg.src = 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800';
            mainImg.alt = 'Property Image';
        }

        // Update property info
        this.updatePropertyInfo();
    }

    updatePropertyInfo() {
        const property = this.currentProperty;

        // Update property status
        const statusBadge = document.getElementById('property-status');
        if (property.listingType === 'for-sale') {
            statusBadge.textContent = 'For Sale';
            statusBadge.className = 'property-status-badge for-sale';
        } else if (property.listingType === 'for-rent') {
            statusBadge.textContent = 'For Rent';
            statusBadge.className = 'property-status-badge for-rent';
        } else if (property.listingType === 'client-project') {
            statusBadge.textContent = property.status === 'completed' ? 'Completed' : 'Under Construction';
            statusBadge.className = 'property-status-badge new-construction';
        }

        // Update property price
        const priceElement = document.getElementById('property-price');
        if (property.listingType === 'for-sale' && property.price) {
            priceElement.textContent = `$${parseInt(property.price).toLocaleString()}`;
        } else if (property.listingType === 'for-rent' && property.monthlyRent) {
            priceElement.textContent = `$${parseInt(property.monthlyRent).toLocaleString()}/month`;
        } else {
            priceElement.textContent = 'Price Available Upon Request';
        }

        // Update property features
        document.getElementById('property-bedrooms').textContent = property.bedrooms || 'N/A';
        document.getElementById('property-bathrooms').textContent = property.bathrooms || 'N/A';
        document.getElementById('property-sqft').textContent = property.squareFootage ? parseInt(property.squareFootage).toLocaleString() : 'N/A';
        document.getElementById('property-year').textContent = property.yearBuilt || 'N/A';

        // Update description
        document.getElementById('property-description-text').textContent = property.description || 'Detailed property information available upon request.';
    }

    showPropertyTypeContent() {
        // Hide all property type sections first
        document.querySelectorAll('.property-type-section').forEach(section => {
            section.classList.add('hidden');
        });

        const property = this.currentProperty;
        
        // Show the appropriate section based on property type
        if (property.listingType === 'for-sale') {
            document.getElementById('for-sale-content').classList.remove('hidden');
        } else if (property.listingType === 'for-rent') {
            document.getElementById('for-rent-content').classList.remove('hidden');
            this.setupBookingPlatforms();
        }
        // For client-project properties, we don't show either section
    }

    setupBookingPlatforms() {
        const property = this.currentProperty;
        
        console.log('Setting up booking platforms for property:', property.name);
        console.log('Airbnb URL:', property.airbnbUrl);
        console.log('Booking.com URL:', property.bookingComUrl);
        
        // Setup booking platform links using correct database field names
        const airbnbBtn = document.getElementById('airbnb-booking');
        const bookingBtn = document.getElementById('booking-com');
        const vrboBtn = document.getElementById('vrbo-booking');

        if (airbnbBtn) {
            // Remove any existing event listeners by cloning the element
            const newAirbnbBtn = airbnbBtn.cloneNode(true);
            airbnbBtn.parentNode.replaceChild(newAirbnbBtn, airbnbBtn);
            
            if (property.airbnbUrl && property.airbnbUrl.trim()) {
                console.log('Setting up Airbnb button with URL:', property.airbnbUrl);
                newAirbnbBtn.href = property.airbnbUrl;
                newAirbnbBtn.target = '_blank';
                newAirbnbBtn.rel = 'noopener noreferrer';
                
                // Remove the click handler that prevents default
                newAirbnbBtn.onclick = null;
            } else {
                console.log('No Airbnb URL found, setting up fallback message');
                newAirbnbBtn.href = '#';
                newAirbnbBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.showToast('Airbnb booking coming soon! Please contact us directly.', 'info');
                });
            }
        }

        if (bookingBtn) {
            // Remove any existing event listeners by cloning the element
            const newBookingBtn = bookingBtn.cloneNode(true);
            bookingBtn.parentNode.replaceChild(newBookingBtn, bookingBtn);
            
            if (property.bookingComUrl && property.bookingComUrl.trim()) {
                console.log('Setting up Booking.com button with URL:', property.bookingComUrl);
                newBookingBtn.href = property.bookingComUrl;
                newBookingBtn.target = '_blank';
                newBookingBtn.rel = 'noopener noreferrer';
                
                // Remove the click handler that prevents default
                newBookingBtn.onclick = null;
            } else {
                console.log('No Booking.com URL found, setting up fallback message');
                newBookingBtn.href = '#';
                newBookingBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.showToast('Booking.com listing coming soon! Please contact us directly.', 'info');
                });
            }
        }

        // Hide VRBO button if no URL is provided since we don't have this field in database
        if (vrboBtn) {
            vrboBtn.style.display = 'none';
        }
        
        // Always show the booking platforms section for rental properties
        const bookingPlatforms = document.querySelector('.booking-platforms');
        if (bookingPlatforms) {
            bookingPlatforms.style.display = 'block';
        }
    }

    showToast(message, type = 'info') {
        const toastContainer = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerHTML = `
            <i class="fas fa-info-circle"></i>
            <span>${message}</span>
        `;
        
        toastContainer.appendChild(toast);
        
        // Remove toast after 5 seconds
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 5000);
    }


    setupEventListeners() {
        // Contact about property - use event delegation for all contact buttons
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('contact-about-property') || 
                e.target.closest('.contact-about-property')) {
                e.preventDefault();
                const property = this.currentProperty;
                let serviceType, message;
                
                if (property.listingType === 'for-sale') {
                    serviceType = 'buy-home';
                    message = `I'm interested in purchasing the property: ${property.name}. Please provide more information about pricing, viewing, and next steps.`;
                } else if (property.listingType === 'for-rent') {
                    serviceType = 'rent-home';
                    message = `I'm interested in booking the rental property: ${property.name}. Please provide availability, rates, and booking information.`;
                } else {
                    serviceType = 'custom-home';
                    message = `I'm interested in the property: ${property.name}. Please provide more information.`;
                }
                
                window.location.href = `contact.html?service=${serviceType}&message=${encodeURIComponent(message)}`;
            }
        });

        // Schedule viewing - use event delegation for all viewing buttons
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('schedule-viewing') || 
                e.target.closest('.schedule-viewing')) {
                e.preventDefault();
                const property = this.currentProperty;
                const message = `I would like to schedule a viewing for: ${property.name}. Please let me know available times that work for both of us.`;
                
                window.location.href = `contact.html?service=consultation&message=${encodeURIComponent(message)}`;
            }
        });

        // Image modal events
        this.setupImageModal();
    }

    setupImageModal() {
        const modal = document.getElementById('image-modal');
        const closeBtn = document.getElementById('close-image-modal');
        const prevBtn = document.getElementById('prev-image');
        const nextBtn = document.getElementById('next-image');

        closeBtn.addEventListener('click', () => this.closeImageModal());
        prevBtn.addEventListener('click', () => this.navigateImage(-1));
        nextBtn.addEventListener('click', () => this.navigateImage(1));

        // Close modal on background click
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.closeImageModal();
            }
        });

        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (!modal.classList.contains('hidden')) {
                if (e.key === 'Escape') this.closeImageModal();
                if (e.key === 'ArrowLeft') this.navigateImage(-1);
                if (e.key === 'ArrowRight') this.navigateImage(1);
            }
        });
    }

    switchTab(tabName) {
        // Update tab buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabName}"]`)?.classList.add('active');

        // Update tab panels
        document.querySelectorAll('.tab-panel').forEach(panel => {
            panel.classList.remove('active');
        });
        document.getElementById(`${tabName}-tab`)?.classList.add('active');
    }

    openImageModal(index, gallery) {
        let images = [];
        
        switch (gallery) {
            case 'property':
                // Use the images we loaded from S3
                images = this.propertyImages || [];
                break;
            case 'floorplan':
                images = (this.currentProperty.floorPlans || []).map(plan => plan.image);
                break;
            case 'amenities':
            case 'neighborhood':
            case 'construction':
                images = (this.currentProperty[`${gallery}Images`] || []).map(img => img.url);
                break;
        }

        if (images.length === 0) return;

        this.currentGallery = images;
        this.currentImageIndex = index;
        
        const modal = document.getElementById('image-modal');
        const modalImage = document.getElementById('modal-image');
        
        modalImage.src = images[index];
        modal.classList.remove('hidden');
        
        // Update navigation buttons
        this.updateModalNavigation();
    }

    closeImageModal() {
        document.getElementById('image-modal').classList.add('hidden');
    }

    navigateImage(direction) {
        if (this.currentGallery.length === 0) return;
        
        this.currentImageIndex += direction;
        
        if (this.currentImageIndex < 0) {
            this.currentImageIndex = this.currentGallery.length - 1;
        } else if (this.currentImageIndex >= this.currentGallery.length) {
            this.currentImageIndex = 0;
        }
        
        document.getElementById('modal-image').src = this.currentGallery[this.currentImageIndex];
        this.updateModalNavigation();
    }

    updateModalNavigation() {
        const prevBtn = document.getElementById('prev-image');
        const nextBtn = document.getElementById('next-image');
        
        prevBtn.style.display = this.currentGallery.length > 1 ? 'block' : 'none';
        nextBtn.style.display = this.currentGallery.length > 1 ? 'block' : 'none';
    }

    showError(message) {
        const container = document.querySelector('.container');
        if (container) {
            container.innerHTML = `
                <div class="error-message">
                    <i class="fas fa-exclamation-triangle"></i>
                    <h2>Error Loading Property</h2>
                    <p>${message}</p>
                    <a href="properties.html" class="btn btn-primary">Back to Properties</a>
                </div>
            `;
        }
    }
}

// Initialize property details manager when page loads
let propertyDetails;
document.addEventListener('DOMContentLoaded', () => {
    propertyDetails = new PropertyDetailsManager();
});
