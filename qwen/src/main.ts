export { ImageGallery, default } from './ImageGallery';
export type { ImageItem, ImageGalleryProps } from './ImageGallery';

// ---- Example usage ----
//
// import React from 'react';
// import { ImageGallery, ImageItem } from './main';
//
// async function fetchImages(): Promise<ImageItem[]> {
//   const res = await fetch('https://api.example.com/images');
//   if (!res.ok) throw new Error('Network error');
//   return res.json();
// }
//
// function App() {
//   return <ImageGallery fetchImages={fetchImages} />;
// }
