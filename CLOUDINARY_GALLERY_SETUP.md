# Cloudinary Tag-Based Image Gallery Setup

This guide explains how to set up and use the new Cloudinary tag-based image gallery system.

## Overview

The gallery system uses Cloudinary's client-side SDK to fetch images by tags, allowing you to organize and display images without exposing API secrets. Images are fetched directly from Cloudinary using public URLs.

## Features

- **Tag-based organization**: Images are organized by tags (team, practice, tournament, events)
- **Responsive design**: Works on desktop, tablet, and mobile devices
- **Modal gallery**: Click any thumbnail to view full-size images in a modal
- **Keyboard navigation**: Use arrow keys and Escape in modal view
- **Loading states**: Shows loading indicators while fetching images
- **Error handling**: Graceful error handling for failed requests

## Setup Instructions

### 1. Tag Your Images in Cloudinary

Before the gallery will work, you need to tag your images in Cloudinary:

1. Log into your Cloudinary dashboard
2. Go to Media Library
3. Select images and add tags:
   - `team` - for team photos
   - `practice` - for practice session photos
   - `tournament` - for tournament photos
   - `events` - for event photos

### 2. Verify Configuration

The gallery is configured in `js/cloudinary-config.js`:

```javascript
const CLOUDINARY_CONFIG = {
    cloudName: 'rgoraya-com', // Your Cloudinary cloud name
    secure: true,
    apiKey: '811518579762459' // Public API key (safe to expose)
};
```

Make sure your cloud name is correct.

### 3. Test the Gallery

1. Open `test-gallery.html` in your browser
2. The gallery should load and display tag buttons
3. Click on different tags to see images (if any are tagged)
4. Click on thumbnails to open the modal gallery

### 4. Integration

The gallery is already integrated into your main `index.html` file in the Gallery section. It will automatically initialize when the page loads.

## How It Works

### Tag-Based Image Retrieval

The gallery uses Cloudinary's public API endpoint:
```
https://res.cloudinary.com/{cloud_name}/image/list/{tag}.json
```

This endpoint returns a JSON list of all images with the specified tag.

### Image Transformations

- **Thumbnails**: 300x200px, fill crop, auto quality/format
- **Full-size**: 1200x800px, fit crop, auto quality/format

### Client-Side Security

- Only the public cloud name and API key are exposed
- No API secret is used in client-side code
- Images are fetched using public URLs only

## Customization

### Adding New Tags

To add new tags, edit the `createGalleryHTML()` method in `js/cloudinary-gallery.js`:

```javascript
<button class="tag-btn" data-tag="newtag">New Tag</button>
```

### Changing Image Transformations

Modify the `GALLERY_CONFIG` in `js/cloudinary-config.js`:

```javascript
const GALLERY_CONFIG = {
    thumbnailTransform: {
        width: 400,  // Change thumbnail width
        height: 300, // Change thumbnail height
        crop: 'fill',
        quality: 'auto',
        format: 'auto'
    },
    // ... other options
};
```

### Styling

All styles are in `css/cloudinary-gallery.css`. The design matches your site's color scheme:
- Primary color: #ffc800 (yellow)
- Dark color: #212529 (dark gray)
- Fonts: Montserrat and Roboto Slab

## Troubleshooting

### No Images Loading

1. **Check tags**: Make sure images are properly tagged in Cloudinary
2. **Check cloud name**: Verify the cloud name in `cloudinary-config.js`
3. **Check browser console**: Look for error messages
4. **Test with one tag**: Try the test page with just one tag first

### CORS Issues

If you encounter CORS issues:
1. Make sure you're using the correct Cloudinary cloud name
2. Check that the images are public in Cloudinary
3. Verify the API key is correct

### Performance Issues

- Images are loaded on-demand when tags are clicked
- Thumbnails are optimized for fast loading
- Full-size images are only loaded when modal is opened

## Browser Support

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## File Structure

```
├── js/
│   ├── cloudinary-config.js    # Configuration
│   └── cloudinary-gallery.js   # Main gallery functionality
├── css/
│   └── cloudinary-gallery.css  # Gallery styles
├── index.html                  # Main site with integrated gallery
└── test-gallery.html          # Test page for gallery
```

## Next Steps

1. Tag your images in Cloudinary with the appropriate tags
2. Test the gallery using `test-gallery.html`
3. Verify the gallery works on your main site
4. Customize tags and styling as needed

The gallery is now ready to use and will automatically display your tagged images from Cloudinary!
