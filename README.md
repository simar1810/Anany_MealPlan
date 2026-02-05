# 🎨 Image Gallery - Made with ❤️ for Anany Mehra

A beautiful, personalized image review gallery designed specifically for Anany Mehra to review and verify meal images from a large dataset.

## ✨ Features

- 🖼️ **Image-Focused Design**: Beautiful gallery view showcasing only meal images
- 🎨 **Stunning UI/UX**: Gradient backgrounds, smooth animations, and modern design
- ⚡ **Lightning Fast**: Virtualized rendering handles 19,000+ images efficiently
- ⌨️ **Keyboard Navigation**: Navigate with arrow keys, close with ESC
- ✅ **Quick Review**: One-click review status buttons (Verified, Incorrect, Needs Review)
- 📊 **Progress Tracking**: Real-time review progress with beautiful progress bar
- 🔍 **Smart Search**: Instantly search through thousands of images
- 📤 **Export Results**: Download review results as JSON
- 💾 **Auto-Save**: Review statuses saved automatically in browser localStorage

## 🚀 Quick Start

### Installation

```bash
npm install
```

### Run Development Server

```bash
npm run dev
```

The app will automatically:
1. Load `wellnessz_backendstage.dishes.json` from the public folder
2. Filter to show only meals with images
3. Display them in a beautiful gallery

### Configure S3 Base URL

When you first open the app, enter your S3 bucket base URL to view images:

```
https://your-bucket.s3.amazonaws.com
```

This will be saved for future sessions.

## 🎯 How to Use

### Reviewing Images

1. **Browse Gallery**: Scroll through the beautiful image grid
2. **Click Image**: Click any image to view it full-screen
3. **Quick Actions**: Hover over images to see quick review buttons
4. **Mark Status**: 
   - ✅ **Verified**: Image is correct
   - ❌ **Incorrect**: Image doesn't match the meal
   - ⚠️ **Needs Review**: Requires further attention

### Keyboard Shortcuts

- **← →**: Navigate between images in full-screen view
- **ESC**: Close full-screen viewer
- **Click**: Open image in full-screen mode

### Search

Type in the search bar to instantly filter images by dish name.

### Export Results

Click "Export Results" button to download all review statuses as JSON.

## 🎨 Design Highlights

- **Gradient Backgrounds**: Beautiful purple-to-pink gradients
- **Smooth Animations**: Hover effects and transitions throughout
- **Responsive Design**: Works perfectly on all screen sizes
- **Custom Scrollbars**: Styled scrollbars matching the theme
- **Status Indicators**: Color-coded rings around reviewed images
- **Loading States**: Beautiful loading animations

## 📁 Project Structure

```
src/
├── components/
│   ├── ImageGallery.jsx      # Main gallery component
│   ├── ImageViewer.jsx        # Full-screen image viewer
│   └── FileLoader.jsx         # Manual file loader (fallback)
├── utils/
│   ├── image.js               # Image URL utilities
│   └── storage.js             # localStorage utilities
├── App.jsx                    # Main app component
└── index.css                  # Global styles with custom animations
```

## 🔧 Configuration

The app automatically loads `wellnessz_backendstage.dishes.json` from the public folder. If auto-load fails, you can manually load the file using the file loader.

## 💝 Made with Love

This application was crafted specifically for Anany Mehra with attention to detail, beautiful design, and smooth user experience. Every interaction is designed to make the review process enjoyable and efficient.

## 📝 Notes

- Only meals with `image.s3Key` are displayed
- Review statuses persist in browser localStorage
- Images are lazy-loaded for optimal performance
- The gallery uses virtualization to handle large datasets smoothly

---

**Enjoy reviewing, Anany! 🎉**
