/**
 * Cloudinary Tag-Based Image Gallery
 * Client-side implementation using Cloudinary's client-side SDK
 * Searches for images by tags and displays them in a gallery
 */

class CloudinaryGallery {
    constructor(containerId, options = {}) {
        this.container = document.getElementById(containerId);
        this.options = {
            cloudName: options.cloudName || CLOUDINARY_CONFIG.cloudName,
            apiKey: options.apiKey || CLOUDINARY_CONFIG.apiKey,
            thumbnailTransform: options.thumbnailTransform || GALLERY_CONFIG.thumbnailTransform,
            fullSizeTransform: options.fullSizeTransform || GALLERY_CONFIG.fullSizeTransform,
            albumThumbnailTransform: options.albumThumbnailTransform || GALLERY_CONFIG.albumThumbnailTransform,
            maxResults: options.maxResults || GALLERY_CONFIG.maxResults,
            albums: options.albums || GALLERY_CONFIG.albums,
            ...options
        };
        
        this.currentTag = null;
        this.currentImages = [];
        this.currentIndex = 0;
        
        this.init();
    }
    
    init() {
        this.createGalleryHTML();
        this.bindEvents();
        this.loadAlbumCounts();
    }
    
    createGalleryHTML() {
        // Generate album HTML from configuration
        const albumsHTML = this.options.albums.map(album => {
            const thumbnailContent = album.thumbnailImage 
                ? `<img src="${this.buildImageUrl(album.thumbnailImage, this.options.albumThumbnailTransform)}" alt="${album.title}" onerror="this.style.display='none'; this.nextElementSibling.style.display='block';">
                   <i class="${album.icon}" style="display:none;"></i>`
                : `<i class="${album.icon}"></i>`;
            
            return `
                <div class="album-item" data-tag="${album.tag}">
                    <div class="album-thumbnail">
                        <div class="album-placeholder">
                            ${thumbnailContent}
                        </div>
                        <div class="album-overlay">
                            <div class="album-info">
                                <h3>${album.title}</h3>
                                <p>${album.description}</p>
                            </div>
                        </div>
                    </div>
                    <div class="album-footer">
                        <h4>${album.title}</h4>
                        <p>${album.description}</p>
                        <div class="album-count" data-tag="${album.tag}">
                            <i class="fas fa-images"></i>
                            <span class="count-text">Loading...</span>
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        this.container.innerHTML = `
            <div class="cloudinary-gallery">
                <!-- Album Thumbnails -->
                <div class="albums-container" id="albums-container">
                    <div class="album-grid">
                        ${albumsHTML}
                    </div>
                </div>
                
                <!-- Loading Indicator -->
                <div class="gallery-loading" id="gallery-loading" style="display: none;">
                    <div class="spinner"></div>
                    <p>Loading images...</p>
                </div>
                
                <!-- Tag Gallery Overlay -->
                <div class="tag-gallery-overlay" id="tag-gallery-overlay" style="display: none;">
                    <div class="overlay-content">
                        <div class="overlay-header">
                            <h2 id="overlay-title">Gallery</h2>
                            <button class="overlay-close" id="overlay-close">&times;</button>
                        </div>
                        <div class="overlay-grid" id="overlay-grid">
                            <!-- Images will be loaded here -->
                        </div>
                    </div>
                </div>
                
                <!-- Modal Gallery -->
                <div class="gallery-modal" id="gallery-modal" style="display: none;">
                    <div class="modal-content">
                        <span class="modal-close">&times;</span>
                        <div class="modal-navigation">
                            <button class="modal-prev" id="modal-prev">&larr;</button>
                            <button class="modal-next" id="modal-next">&rarr;</button>
                        </div>
                        <div class="modal-image-container">
                            <img class="modal-image" id="modal-image" src="" alt="">
                        </div>
                        <div class="modal-info">
                            <div class="modal-counter">
                                <span id="modal-counter">1 / 1</span>
                            </div>
                            <div class="modal-tag">
                                <span id="modal-tag">Tag</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
    
    bindEvents() {
        // Album thumbnail clicks
        const albumItems = this.container.querySelectorAll('.album-item');
        albumItems.forEach(item => {
            item.addEventListener('click', (e) => {
                const tag = e.currentTarget.getAttribute('data-tag');
                this.openTagGallery(tag);
            });
        });
        
        // Overlay close button
        const overlayCloseBtn = this.container.querySelector('#overlay-close');
        overlayCloseBtn.addEventListener('click', () => this.closeTagGallery());
        
        // Close overlay when clicking outside
        const overlay = this.container.querySelector('#tag-gallery-overlay');
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                this.closeTagGallery();
            }
        });
        
        // Modal events
        const modal = this.container.querySelector('#gallery-modal');
        const closeBtn = this.container.querySelector('.modal-close');
        const prevBtn = this.container.querySelector('#modal-prev');
        const nextBtn = this.container.querySelector('#modal-next');
        
        closeBtn.addEventListener('click', () => this.closeModal());
        prevBtn.addEventListener('click', () => this.showPreviousImage());
        nextBtn.addEventListener('click', () => this.showNextImage());
        
        // Close modal when clicking outside
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.closeModal();
            }
        });
        
        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (modal.style.display === 'block') {
                if (e.key === 'Escape') this.closeModal();
                if (e.key === 'ArrowLeft') this.showPreviousImage();
                if (e.key === 'ArrowRight') this.showNextImage();
            }
            if (overlay.style.display === 'block') {
                if (e.key === 'Escape') this.closeTagGallery();
            }
        });
    }
    
    async openTagGallery(tag) {
        this.showLoading(true);
        this.currentTag = tag;
        
        // Update overlay title
        const overlayTitle = this.container.querySelector('#overlay-title');
        const album = this.options.albums.find(album => album.tag === tag);
        overlayTitle.textContent = album ? album.title : tag;
        
        try {
            let images = [];
            
            if (tag === 'all') {
                // Load images from all configured album tags
                const tags = this.options.albums.map(album => album.tag);
                for (const tagName of tags) {
                    const tagImages = await this.fetchImagesByTag(tagName);
                    images = images.concat(tagImages);
                }
            } else {
                images = await this.fetchImagesByTag(tag);
            }
            
            this.currentImages = images;
            this.displayImagesInOverlay(images);
            
            // Show overlay
            const overlay = this.container.querySelector('#tag-gallery-overlay');
            overlay.style.display = 'block';
            document.body.style.overflow = 'hidden';
            
            // Show helpful message if no images found
            if (images.length === 0) {
                this.showNoImagesMessageInOverlay(tag);
            }
        } catch (error) {
            console.error('Error loading images:', error);
            this.showErrorInOverlay('Failed to load images. Please check your Cloudinary configuration and ensure images are properly tagged.');
        } finally {
            this.showLoading(false);
        }
    }
    
    closeTagGallery() {
        const overlay = this.container.querySelector('#tag-gallery-overlay');
        overlay.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
    
    async loadAlbumCounts() {
        // Load photo counts for each album
        for (const album of this.options.albums) {
            try {
                const images = await this.fetchImagesByTag(album.tag);
                const countElement = this.container.querySelector(`[data-tag="${album.tag}"] .count-text`);
                if (countElement) {
                    const count = images.length;
                    countElement.textContent = count === 1 ? '1 photo' : `${count} photos`;
                }
            } catch (error) {
                console.error(`Error loading count for album "${album.tag}":`, error);
                const countElement = this.container.querySelector(`[data-tag="${album.tag}"] .count-text`);
                if (countElement) {
                    countElement.textContent = '0 photos';
                }
            }
        }
    }
    
    async loadImagesByTag(tag) {
        this.showLoading(true);
        this.currentTag = tag;
        
        try {
            let images = [];
            
            if (tag === 'all') {
                // Load images from multiple tags
                const tags = ['team', 'practice', 'tournament', 'events'];
                for (const tagName of tags) {
                    const tagImages = await this.fetchImagesByTag(tagName);
                    images = images.concat(tagImages);
                }
            } else {
                images = await this.fetchImagesByTag(tag);
            }
            
            this.currentImages = images;
            this.displayImages(images);
            
            // Show helpful message if no images found
            if (images.length === 0) {
                this.showNoImagesMessage(tag);
            }
        } catch (error) {
            console.error('Error loading images:', error);
            this.showError('Failed to load images. Please check your Cloudinary configuration and ensure images are properly tagged.');
        } finally {
            this.showLoading(false);
        }
    }
    
    async fetchImagesByTag(tag) {
        // Use Cloudinary's public API to search by tag
        // Note: This requires images to be tagged in Cloudinary dashboard
        const url = `https://res.cloudinary.com/${this.options.cloudName}/image/list/${tag}.json`;
        
        try {
            console.log(`Fetching images for tag: ${tag}`);
            const response = await fetch(url);
            
            if (!response.ok) {
                console.warn(`No images found for tag "${tag}" or tag doesn't exist`);
                return [];
            }
            
            const data = await response.json();
            console.log(`Found ${data.resources ? data.resources.length : 0} images for tag "${tag}"`);
            return data.resources || [];
        } catch (error) {
            console.error(`Error fetching images for tag "${tag}":`, error);
            return [];
        }
    }
    
    displayImagesInOverlay(images) {
        const grid = this.container.querySelector('#overlay-grid');
        
        if (images.length === 0) {
            grid.innerHTML = '<div class="no-images">No images found for this tag.</div>';
            return;
        }
        
        grid.innerHTML = images.map((image, index) => {
            const thumbnailUrl = this.buildImageUrl(image.public_id, this.options.thumbnailTransform);
            return `
                <div class="gallery-item" data-index="${index}">
                    <img src="${thumbnailUrl}" 
                         alt="${image.public_id}" 
                         data-full-url="${this.buildImageUrl(image.public_id, this.options.fullSizeTransform)}"
                         data-tag="${this.currentTag}">
                    <div class="gallery-overlay">
                        <div class="gallery-overlay-content">
                            <i class="fas fa-search-plus"></i>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
        
        // Add click events to gallery items
        const galleryItems = grid.querySelectorAll('.gallery-item');
        galleryItems.forEach((item, index) => {
            item.addEventListener('click', () => {
                this.openModal(index);
            });
        });
    }
    
    displayImages(images) {
        const grid = this.container.querySelector('#gallery-grid');
        
        if (images.length === 0) {
            grid.innerHTML = '<div class="no-images">No images found for this tag.</div>';
            return;
        }
        
        grid.innerHTML = images.map((image, index) => {
            const thumbnailUrl = this.buildImageUrl(image.public_id, this.options.thumbnailTransform);
            return `
                <div class="gallery-item" data-index="${index}">
                    <img src="${thumbnailUrl}" 
                         alt="${image.public_id}" 
                         data-full-url="${this.buildImageUrl(image.public_id, this.options.fullSizeTransform)}"
                         data-tag="${this.currentTag}">
                    <div class="gallery-overlay">
                        <div class="gallery-overlay-content">
                            <i class="fas fa-search-plus"></i>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
        
        // Add click events to gallery items
        const galleryItems = grid.querySelectorAll('.gallery-item');
        galleryItems.forEach((item, index) => {
            item.addEventListener('click', () => {
                this.openModal(index);
            });
        });
    }
    
    buildImageUrl(publicId, transform) {
        const { width, height, crop, quality, format } = transform;
        const baseUrl = `https://res.cloudinary.com/${this.options.cloudName}/image/upload`;
        const transformations = [];
        
        if (width) transformations.push(`w_${width}`);
        if (height) transformations.push(`h_${height}`);
        if (crop) transformations.push(`c_${crop}`);
        if (quality) transformations.push(`q_${quality}`);
        if (format) transformations.push(`f_${format}`);
        
        const transformString = transformations.length > 0 ? transformations.join(',') + '/' : '';
        return `${baseUrl}/${transformString}${publicId}`;
    }
    
    openModal(index) {
        this.currentIndex = index;
        const modal = this.container.querySelector('#gallery-modal');
        const modalImage = this.container.querySelector('#modal-image');
        const modalCounter = this.container.querySelector('#modal-counter');
        const modalTag = this.container.querySelector('#modal-tag');
        
        const image = this.currentImages[index];
        const fullUrl = this.buildImageUrl(image.public_id, this.options.fullSizeTransform);
        
        modalImage.src = fullUrl;
        modalImage.alt = image.public_id;
        modalCounter.textContent = `${index + 1} / ${this.currentImages.length}`;
        modalTag.textContent = this.currentTag;
        
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }
    
    closeModal() {
        const modal = this.container.querySelector('#gallery-modal');
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
    
    showPreviousImage() {
        if (this.currentIndex > 0) {
            this.currentIndex--;
            this.openModal(this.currentIndex);
        }
    }
    
    showNextImage() {
        if (this.currentIndex < this.currentImages.length - 1) {
            this.currentIndex++;
            this.openModal(this.currentIndex);
        }
    }
    
    showLoading(show) {
        const loading = this.container.querySelector('#gallery-loading');
        loading.style.display = show ? 'block' : 'none';
    }
    
    showError(message) {
        const grid = this.container.querySelector('#gallery-grid');
        grid.innerHTML = `<div class="gallery-error">${message}</div>`;
    }
    
    showNoImagesMessage(tag) {
        const grid = this.container.querySelector('#gallery-grid');
        const message = tag === 'all' 
            ? 'No images found. Please tag your images in Cloudinary with: team, practice, tournament, or events.'
            : `No images found for "${tag}" tag. Please tag some images with "${tag}" in your Cloudinary dashboard.`;
        grid.innerHTML = `<div class="no-images">${message}</div>`;
    }
    
    showNoImagesMessageInOverlay(tag) {
        const grid = this.container.querySelector('#overlay-grid');
        const album = this.options.albums.find(album => album.tag === tag);
        const albumTitle = album ? album.title : tag;
        
        const message = tag === 'all' 
            ? `No images found. Please tag your images in Cloudinary with: ${this.options.albums.map(a => a.tag).join(', ')}.`
            : `No images found for "${albumTitle}" tag. Please tag some images with "${tag}" in your Cloudinary dashboard.`;
        grid.innerHTML = `<div class="no-images">${message}</div>`;
    }
    
    showErrorInOverlay(message) {
        const grid = this.container.querySelector('#overlay-grid');
        grid.innerHTML = `<div class="gallery-error">${message}</div>`;
    }
}

// Initialize gallery when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Auto-initialize if container exists
    const galleryContainer = document.getElementById('cloudinary-gallery');
    if (galleryContainer) {
        console.log('Initializing Cloudinary Gallery...');
        console.log('Cloud Name:', CLOUDINARY_CONFIG.cloudName);
        console.log('API Key:', CLOUDINARY_CONFIG.apiKey);
        window.cloudinaryGallery = new CloudinaryGallery('cloudinary-gallery');
    } else {
        console.warn('Cloudinary gallery container not found');
    }
});
