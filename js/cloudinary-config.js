/**
 * Cloudinary Configuration for Client-Side Gallery
 * This configuration allows client-side access to Cloudinary resources
 * without exposing API secrets by using public cloud name only
 */

// Cloudinary configuration
const CLOUDINARY_CONFIG = {
    cloudName: 'rgoraya-com', // Your Cloudinary cloud name
    secure: true, // Use HTTPS
    apiKey: '811518579762459' // Public API key (safe to expose)
};

// Cloudinary will be available globally when loaded

// Gallery configuration
const GALLERY_CONFIG = {
    // Default transformations for thumbnails
    thumbnailTransform: {
        width: 400,
        height: 300,
        crop: 'fill',
        quality: 'auto',
        format: 'auto'
    },
    // Default transformations for full-size images
    fullSizeTransform: {
        width: 1200,
        height: 800,
        crop: 'fit',
        quality: 'auto',
        format: 'auto'
    },
    // Maximum number of images to load per tag
    maxResults: 50,
    
    // Album configuration - customize your albums here
    albums: [
        {
            tag: 'strikers_at_khalsa_tournament',
            title: 'Strikers at Khalsa Tournament',
            description: 'Team photos from Khalsa Tournament, Stockton, CA',
            thumbnailImage: 'Strikers/Strikers at Khalsa Tournament/4e97a727-d754-4317-82b2-4ed9f9666ca3', // Cloudinary public_id
            icon: 'fas fa-users' // Fallback icon if image fails to load
        },
        {
            tag: 'u17_indoor',
            title: 'Strikers at U17 Indoor Tournament',
            description: 'Team photos from U17 Indoor Tournament',
            thumbnailImage: 'Strikers/U17 indoor/A7407750', // Cloudinary public_id
            icon: 'fas fa-users' // Fallback icon if image fails to load
        },
        {
            tag: 'strikers_arena',
            title: 'Strikers Practice Facility',
            description: 'A look at our training facility',
            thumbnailImage: 'Strikers/arena/arena',
            icon: 'fas fa-running'
        }
        // add more albums here
    ],
    
    // Album thumbnail transformations
    albumThumbnailTransform: {
        width: 450,
        // height: 200,
        crop: 'fill',
        quality: 'auto',
        format: 'auto'
    }
};

// Export configuration for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { CLOUDINARY_CONFIG, GALLERY_CONFIG };
}
