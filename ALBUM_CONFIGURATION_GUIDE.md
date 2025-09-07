# Album Configuration Guide

This guide explains how to configure the Cloudinary gallery albums in your website.

## Configuration Location

All album configuration is done in `js/cloudinary-config.js` in the `GALLERY_CONFIG.albums` array.

## Album Configuration Structure

Each album is defined as an object with the following properties:

```javascript
{
    tag: 'your_cloudinary_tag',           // Required: Cloudinary tag name
    title: 'Album Title',                 // Required: Display title
    description: 'Album description',     // Required: Description text
    thumbnailImage: 'public_id_or_null',  // Optional: Cloudinary public_id
    icon: 'fas fa-icon-name'              // Required: FontAwesome icon class
}
```

## Configuration Examples

### Basic Album with Icon Only
```javascript
{
    tag: 'practice',
    title: 'Practice',
    description: 'Training sessions and drills',
    thumbnailImage: null, // No custom image, use icon
    icon: 'fas fa-running'
}
```

### Album with Custom Thumbnail Image
```javascript
{
    tag: 'strikers_at_khalsa_tournament',
    title: 'Team Photos',
    description: 'Team pictures and group shots',
    thumbnailImage: 'f5a06841898a4a2074b665cfa6d2f674', // Cloudinary public_id
    icon: 'fas fa-users' // Fallback icon if image fails
}
```

## Complete Configuration Example

```javascript
albums: [
    {
        tag: 'strikers_at_khalsa_tournament',
        title: 'Team Photos',
        description: 'Team pictures and group shots',
        thumbnailImage: 'f5a06841898a4a2074b665cfa6d2f674',
        icon: 'fas fa-users'
    },
    {
        tag: 'practice',
        title: 'Practice',
        description: 'Training sessions and drills',
        thumbnailImage: null,
        icon: 'fas fa-running'
    },
    {
        tag: 'tournament',
        title: 'Tournaments',
        description: 'Competition and matches',
        thumbnailImage: 'tournament_thumbnail_id',
        icon: 'fas fa-trophy'
    },
    {
        tag: 'events',
        title: 'Events',
        description: 'Special events and gatherings',
        thumbnailImage: null,
        icon: 'fas fa-calendar-alt'
    }
]
```

## How to Add/Remove Albums

### Adding a New Album

1. **Add the album object** to the `albums` array in `cloudinary-config.js`
2. **Tag your images** in Cloudinary with the specified tag
3. **Optionally add a thumbnail image** by setting `thumbnailImage` to a Cloudinary public_id

### Removing an Album

1. **Remove the album object** from the `albums` array
2. The album will no longer appear in the gallery

### Reordering Albums

Simply reorder the objects in the `albums` array. The gallery will display them in the same order.

## Thumbnail Image Configuration

### Using Cloudinary Images as Thumbnails

1. **Upload your thumbnail image** to Cloudinary
2. **Copy the public_id** from Cloudinary dashboard
3. **Set `thumbnailImage`** to the public_id
4. **Keep the `icon`** as a fallback

### Thumbnail Image Transformations

Album thumbnails are automatically transformed using these settings:

```javascript
albumThumbnailTransform: {
    width: 400,
    height: 200,
    crop: 'fill',
    quality: 'auto',
    format: 'auto'
}
```

You can customize these transformations in the `GALLERY_CONFIG` object.

## Icon Configuration

### Available FontAwesome Icons

Use any FontAwesome icon class. Popular options:

- `fas fa-users` - People/Team
- `fas fa-running` - Sports/Activity
- `fas fa-trophy` - Competition/Awards
- `fas fa-calendar-alt` - Events
- `fas fa-camera` - Photography
- `fas fa-football-ball` - Sports
- `fas fa-medal` - Awards
- `fas fa-star` - Featured
- `fas fa-heart` - Favorites
- `fas fa-home` - Home/Base

### Custom Icons

You can use any FontAwesome icon by changing the `icon` property:

```javascript
icon: 'fas fa-your-icon-name'
```

## Error Handling

### Image Load Failures

If a thumbnail image fails to load:
1. The image will be hidden
2. The fallback icon will be displayed
3. No error will be shown to users

### Missing Tags

If no images are found for a tag:
- A helpful message will be displayed
- Users will be instructed to tag images in Cloudinary

## Best Practices

### Tag Naming

- Use descriptive, consistent tag names
- Avoid spaces (use underscores instead)
- Keep tags short but meaningful

### Thumbnail Images

- Use high-quality images that represent the album content
- Ensure images work well at 400x200px size
- Test that images load properly

### Descriptions

- Keep descriptions concise but informative
- Use consistent tone and style
- Make descriptions helpful for users

## Testing Your Configuration

1. **Update the configuration** in `cloudinary-config.js`
2. **Refresh your browser** at http://localhost:8000
3. **Check the gallery section** to see your changes
4. **Test each album** by clicking on the thumbnails
5. **Verify images load** correctly in the overlays

## Troubleshooting

### Albums Not Appearing

- Check that the `albums` array is properly formatted
- Ensure all required properties are present
- Check browser console for JavaScript errors

### Thumbnail Images Not Loading

- Verify the Cloudinary public_id is correct
- Check that the image exists in your Cloudinary account
- Ensure the image is public (not private)

### Icons Not Displaying

- Verify FontAwesome is loaded on your page
- Check that the icon class name is correct
- Use the FontAwesome website to verify icon names

## Advanced Configuration

### Custom Transformations

You can customize how thumbnail images are transformed:

```javascript
albumThumbnailTransform: {
    width: 500,        // Custom width
    height: 250,       // Custom height
    crop: 'fit',       // Different crop mode
    quality: 'high',   // Higher quality
    format: 'webp'     // Specific format
}
```

### Dynamic Configuration

You can also pass custom album configuration when initializing the gallery:

```javascript
const customAlbums = [
    {
        tag: 'custom_tag',
        title: 'Custom Album',
        description: 'Custom description',
        thumbnailImage: 'custom_public_id',
        icon: 'fas fa-custom-icon'
    }
];

window.cloudinaryGallery = new CloudinaryGallery('cloudinary-gallery', {
    albums: customAlbums
});
```

This allows you to have different album configurations for different pages or contexts.
