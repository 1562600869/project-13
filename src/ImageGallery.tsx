import React, { useState, useEffect, useCallback, useRef } from 'react';

// ---- Types ----

export interface ImageItem {
  id: string;
  src: string;
  alt?: string;
  title?: string;
}

export interface ImageGalleryProps {
  /** Async function to fetch image list */
  fetchImages: () => Promise<ImageItem[]>;
}

// ---- SVG Icons ----

const IconBrokenImage = () => (
  <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <circle cx="8.5" cy="8.5" r="1.5" />
    <path d="M21 15l-5-5L5 21" />
    <line x1="4" y1="4" x2="20" y2="20" stroke="currentColor" strokeWidth="2" />
  </svg>
);

const IconEmpty = () => (
  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <circle cx="8.5" cy="8.5" r="1.5" />
    <path d="M21 15l-5-5L5 21" />
  </svg>
);

const IconClose = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const IconChevronLeft = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="15 18 9 12 15 6" />
  </svg>
);

const IconChevronRight = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="9 6 15 12 9 18" />
  </svg>
);

const IconError = () => (
  <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <circle cx="12" cy="16" r="0.5" fill="currentColor" />
  </svg>
);

// ---- Styles ----

const styles: Record<string, React.CSSProperties> = {
  container: {
    padding: 24,
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
    gap: 16,
  },
  card: {
    borderRadius: 8,
    overflow: 'hidden',
    cursor: 'pointer',
    backgroundColor: '#f0f0f0',
    aspectRatio: '1',
    position: 'relative',
    transition: 'transform 0.2s, box-shadow 0.2s',
  },
  cardFailed: {
    cursor: 'default',
  },
  image: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    display: 'block',
  },
  placeholder: {
    width: '100%',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#e8e8e8',
    color: '#999',
    fontSize: 13,
    gap: 8,
  },
  // Loading
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 64,
    gap: 16,
    color: '#666',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  spinner: {
    width: 40,
    height: 40,
    border: '4px solid #e0e0e0',
    borderTopColor: '#4a90d9',
    borderRadius: '50%',
    animation: 'image-gallery-spin 0.8s linear infinite',
  },
  // Error
  errorContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 64,
    gap: 16,
    color: '#d32f2f',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  retryButton: {
    padding: '10px 24px',
    backgroundColor: '#4a90d9',
    color: '#fff',
    border: 'none',
    borderRadius: 6,
    cursor: 'pointer',
    fontSize: 14,
    fontWeight: 500,
    transition: 'background-color 0.2s',
  },
  // Empty state
  emptyContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 64,
    gap: 12,
    color: '#999',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  // Lightbox
  overlay: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    padding: 24,
  },
  lightboxContent: {
    position: 'relative',
    maxWidth: '90vw',
    maxHeight: '90vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  lightboxImage: {
    maxWidth: '90vw',
    maxHeight: '80vh',
    objectFit: 'contain',
    borderRadius: 4,
    display: 'block',
    transition: 'opacity 0.2s',
  },
  lightboxTitle: {
    color: '#fff',
    textAlign: 'center',
    marginTop: 12,
    fontSize: 16,
  },
  lightboxCounter: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 13,
    marginTop: 6,
  },
  closeButton: {
    position: 'fixed',
    top: 16,
    right: 16,
    background: 'rgba(255,255,255,0.1)',
    border: 'none',
    color: '#fff',
    cursor: 'pointer',
    lineHeight: 1,
    padding: 8,
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1001,
    transition: 'background 0.2s',
  },
  navButton: {
    position: 'fixed',
    top: '50%',
    transform: 'translateY(-50%)',
    background: 'rgba(255,255,255,0.1)',
    border: 'none',
    color: '#fff',
    cursor: 'pointer',
    padding: 12,
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1001,
    transition: 'background 0.2s',
  },
  navPrev: {
    left: 16,
  },
  navNext: {
    right: 16,
  },
  lightboxLoading: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 300,
    height: 300,
    color: '#fff',
  },
  lightboxSpinner: {
    width: 36,
    height: 36,
    border: '3px solid rgba(255,255,255,0.2)',
    borderTopColor: '#fff',
    borderRadius: '50%',
    animation: 'image-gallery-spin 0.8s linear infinite',
  },
  lightboxError: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    color: 'rgba(255,255,255,0.7)',
    fontSize: 14,
    width: 300,
    height: 300,
  },
};

// ---- Keyframe injection (once) ----

const KEYFRAME_ID = 'image-gallery-keyframes';

function ensureKeyframes() {
  if (typeof document === 'undefined') return;
  if (document.getElementById(KEYFRAME_ID)) return;
  const style = document.createElement('style');
  style.id = KEYFRAME_ID;
  style.textContent = `
    @keyframes image-gallery-spin {
      to { transform: rotate(360deg); }
    }
  `;
  document.head.appendChild(style);
}

// ---- Lightbox sub-component ----

interface LightboxProps {
  images: ImageItem[];
  currentIndex: number;
  onClose: () => void;
  onNavigate: (index: number) => void;
}

function Lightbox({ images, currentIndex, onClose, onNavigate }: LightboxProps) {
  const [imgLoading, setImgLoading] = useState(true);
  const [imgError, setImgError] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  const image = images[currentIndex];
  const hasMultiple = images.length > 1;

  // Reset loading state when image changes
  useEffect(() => {
    setImgLoading(true);
    setImgError(false);
  }, [image.src]);

  // Keyboard navigation
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && hasMultiple) {
        onNavigate((currentIndex - 1 + images.length) % images.length);
      }
      if (e.key === 'ArrowRight' && hasMultiple) {
        onNavigate((currentIndex + 1) % images.length);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose, onNavigate, currentIndex, images.length, hasMultiple]);

  // Lock body scroll
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, []);

  const handlePrev = () => {
    onNavigate((currentIndex - 1 + images.length) % images.length);
  };
  const handleNext = () => {
    onNavigate((currentIndex + 1) % images.length);
  };

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.lightboxContent} onClick={(e) => e.stopPropagation()}>
        {imgError ? (
          <div style={styles.lightboxError}>
            <IconBrokenImage />
            <span>Failed to load image</span>
          </div>
        ) : (
          <>
            {imgLoading && (
              <div style={styles.lightboxLoading}>
                <div style={styles.lightboxSpinner} />
              </div>
            )}
            <img
              ref={imgRef}
              src={image.src}
              alt={image.alt ?? image.title ?? ''}
              style={{
                ...styles.lightboxImage,
                opacity: imgLoading ? 0 : 1,
                display: imgLoading ? 'none' : 'block',
              }}
              onLoad={() => setImgLoading(false)}
              onError={() => { setImgLoading(false); setImgError(true); }}
            />
          </>
        )}
        {image.title && <div style={styles.lightboxTitle}>{image.title}</div>}
        {hasMultiple && (
          <div style={styles.lightboxCounter}>
            {currentIndex + 1} / {images.length}
          </div>
        )}
      </div>

      {/* Close button */}
      <button
        style={styles.closeButton}
        onClick={onClose}
        aria-label="Close"
        onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.2)'; }}
        onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; }}
      >
        <IconClose />
      </button>

      {/* Navigation arrows */}
      {hasMultiple && (
        <>
          <button
            style={{ ...styles.navButton, ...styles.navPrev }}
            onClick={(e) => { e.stopPropagation(); handlePrev(); }}
            aria-label="Previous image"
            onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.2)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; }}
          >
            <IconChevronLeft />
          </button>
          <button
            style={{ ...styles.navButton, ...styles.navNext }}
            onClick={(e) => { e.stopPropagation(); handleNext(); }}
            aria-label="Next image"
            onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.2)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; }}
          >
            <IconChevronRight />
          </button>
        </>
      )}
    </div>
  );
}

// ---- Main Component ----

export function ImageGallery({ fetchImages }: ImageGalleryProps) {
  const [images, setImages] = useState<ImageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [failedIds, setFailedIds] = useState<Set<string>>(new Set());
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const loadImages = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchImages();
      setImages(data);
      setFailedIds(new Set());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load images');
    } finally {
      setLoading(false);
    }
  }, [fetchImages]);

  useEffect(() => {
    ensureKeyframes();
    loadImages();
  }, [loadImages]);

  const handleImageError = (id: string) => {
    setFailedIds((prev) => new Set(prev).add(id));
  };

  // Only open lightbox for successfully loaded images
  const viewableImages = images.filter((img) => !failedIds.has(img.id));

  const openLightbox = (img: ImageItem) => {
    const idx = viewableImages.findIndex((v) => v.id === img.id);
    if (idx >= 0) setLightboxIndex(idx);
  };

  // ---- Render states ----

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner} />
        <span>Loading images...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.errorContainer}>
        <IconError />
        <span>Error: {error}</span>
        <button
          style={styles.retryButton}
          onClick={loadImages}
          onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#357abd'; }}
          onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#4a90d9'; }}
        >
          Retry
        </button>
      </div>
    );
  }

  if (images.length === 0) {
    return (
      <div style={styles.emptyContainer}>
        <IconEmpty />
        <span>No images to display</span>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.grid}>
        {images.map((img) => {
          const failed = failedIds.has(img.id);
          return (
            <div
              key={img.id}
              style={{ ...styles.card, ...(failed ? styles.cardFailed : {}) }}
              onClick={() => !failed && openLightbox(img)}
              onMouseEnter={(e) => {
                if (!failed) {
                  e.currentTarget.style.transform = 'scale(1.03)';
                  e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.15)';
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = '';
                e.currentTarget.style.boxShadow = '';
              }}
            >
              {failed ? (
                <div style={styles.placeholder}>
                  <IconBrokenImage />
                  <span>Failed to load</span>
                </div>
              ) : (
                <img
                  src={img.src}
                  alt={img.alt ?? img.title ?? ''}
                  style={styles.image}
                  onError={() => handleImageError(img.id)}
                  loading="lazy"
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Lightbox */}
      {lightboxIndex !== null && viewableImages.length > 0 && (
        <Lightbox
          images={viewableImages}
          currentIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onNavigate={setLightboxIndex}
        />
      )}
    </div>
  );
}

export default ImageGallery;
