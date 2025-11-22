# Custom Segment Video Player

A web-based video player that allows you to play specific segments of YouTube videos. Perfect for showcasing customer names or specific sections where each viewer should only see their relevant part.

## Features

-  🎥 **YouTube Video Integration**: Load any YouTube video by URL
-  ⏱️ **Segment-based Playback**: Define specific time ranges to play
-  🎯 **Skip Non-relevant Parts**: Automatically skips sections not in your defined segments
-  👤 **Customer Personalization**: Add customer names for personalized viewing
-  📱 **Responsive Design**: Works on desktop and mobile devices
-  ⚡ **Real-time Progress**: Visual progress tracking within each segment

## How to Use

1. **Enter YouTube URL**: Paste the full YouTube video URL
2. **Define Segments**: Enter time segments in the format `start-end` (in seconds)
   -  Example: `10-25, 45-60, 120-135`
   -  This will play seconds 10-25, then 45-60, then 120-135
3. **Add Customer Name** (optional): For personalized viewing experience
4. **Load Video**: Click "Load Video" to initialize
5. **Play Segments**: Click "Play Segments" to start segment-based playback

## Example Use Cases

### Customer Showcase Video

```
Video: Company testimonial compilation
Segments: 15-30, 65-80, 145-160
Customer: John Smith
Result: John only sees the 3 segments containing his testimonial
```

### Product Demo Sections

```
Video: 10-minute product walkthrough
Segments: 30-90, 180-240, 420-480
Customer: Enterprise Client
Result: Shows only the enterprise-specific features
```

## Technical Details

### Supported Formats

-  YouTube URLs (youtube.com/watch?v= or youtu.be/)
-  Time in seconds (integer or decimal)
-  Multiple segments separated by commas

### File Structure

```
├── index.html          # Main HTML structure
├── style.css           # Styling and responsive design
├── script.js           # Core functionality and YouTube API integration
└── README.md           # This documentation
```

## Setup Instructions

1. **Download/Clone** all files to a folder
2. **Open `index.html`** in a web browser
3. **No server required** - runs entirely in the browser
4. **Internet connection needed** for YouTube API and video streaming

## Browser Compatibility

-  ✅ Chrome 60+
-  ✅ Firefox 55+
-  ✅ Safari 12+
-  ✅ Edge 79+

## API Dependencies

-  **YouTube Iframe API**: Automatically loaded from `https://www.youtube.com/iframe_api`
-  **No additional installations** required

## Customization Options

### Modify Segment Display

Edit the `displaySegments()` function in `script.js` to change how segments are shown.

### Style Customization

Modify `style.css` to change colors, fonts, and layout:

-  Primary colors: `#667eea`, `#764ba2`
-  Accent colors: `#ff6b6b`, `#ee5a52`
-  Background gradients and animations

### Add New Features

The modular structure allows easy addition of:

-  Segment presets for different customer types
-  Export/import of segment configurations
-  Video quality controls
-  Playback speed adjustment

## Security & Privacy

-  **No data storage**: All inputs are processed locally
-  **No server communication**: Except YouTube API for video streaming
-  **No user tracking**: No analytics or data collection

## Troubleshooting

### Video Won't Load

1. Check YouTube URL format
2. Ensure video is not private or region-blocked
3. Verify internet connection

### Segments Not Playing Correctly

1. Check time format (use seconds, not minutes:seconds)
2. Ensure start time < end time
3. Verify segments don't overlap problematically

### Performance Issues

1. Close other browser tabs
2. Check internet speed for smooth video streaming
3. Reduce number of simultaneous segments

## Future Enhancements

-  [ ] Support for other video platforms (Vimeo, etc.)
-  [ ] Preset segment templates
-  [ ] Advanced customer management
-  [ ] Analytics and viewing reports
-  [ ] Batch processing for multiple customers
-  [ ] Video quality selection
-  [ ] Offline segment configuration

## License

This project is open source. Feel free to modify and distribute according to your needs.

## Support

For issues or questions:

1. Check the troubleshooting section
2. Verify all file paths are correct
3. Ensure YouTube API is accessible from your browser
