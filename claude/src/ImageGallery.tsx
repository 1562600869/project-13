import React, { useState, useEffect, useCallback } from 'react';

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
    fontSize: 14,
    gap: 8,
  },
  placeholderIcon: {
    fontSize: 36,
    lineHeight: 1,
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
  },
  emptyIcon: {
    fontSize: 48,
    lineHeight: 1,
  },
  // Lightbox
  overlay: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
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
  },
  lightboxImage: {
    maxWidth: '90vw',
    maxHeight: '85vh',
    objectFit: 'contain',
    borderRadius: 4,
    display: 'block',
  },
  lightboxTitle: {
    color: '#fff',
    textAlign: 'center',
    marginTop: 12,
    fontSize: 16,
  },
  closeButton: {
    position: 'absolute',
    top: -40,
    right: -8,
    background: 'none',
    border: 'none',
    color: '#fff',
    fontSize: 32,
    cursor: 'pointer',
    lineHeight: 1,
    padding: 4,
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

// ---- Component ----

export function ImageGallery({ fetchImages }: ImageGalleryProps) {
  const [images, setImages] = useState<ImageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [failedIds, setFailedIds] = useState<Set<string>>(new Set());
  const [selectedImage, setSelectedImage] = useState<ImageItem | null>(null);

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

  // Close lightbox on ESC
  useEffect(() => {
    if (!selectedImage) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedImage(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [selectedImage]);

  const handleImageError = (id: string) => {
    setFailedIds((prev) => new Set(prev).add(id));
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
        <span style={{ fontSize: 36 }}>!</span>
        <span>Error: {error}</span>
        <button style={styles.retryButton} onClick={loadImages}>
          Retry
        </button>
      </div>
    );
  }

  if (images.length === 0) {
    return (
      <div style={styles.emptyContainer}>
        <span style={styles.emptyIcon}>&#128247;</span>
        <span>No images to display</span>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.grid}>
        {images.map((img) => (
          <div
            key={img.id}
            style={styles.card}
            onClick={() => !failedIds.has(img.id) && setSelectedImage(img)}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLDivElement).style.transform = 'scale(1.03)';
              (e.currentTarget as HTMLDivElement).style.boxShadow = '0 4px 20px rgba(0,0,0,0.15)';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLDivElement).style.transform = '';
              (e.currentTarget as HTMLDivElement).style.boxShadow = '';
            }}
          >
            {failedIds.has(img.id) ? (
              <div style={styles.placeholder}>
                <span style={styles.placeholderIcon}>&#128444;</span>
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
        ))}
      </div>

      {/* Lightbox */}
      {selectedImage && (
        <div style={styles.overlay} onClick={() => setSelectedImage(null)}>
          <div
            style={styles.lightboxContent}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              style={styles.closeButton}
              onClick={() => setSelectedImage(null)}
              aria-label="Close"
            >
              &times;
            </button>
            <img
              src={selectedImage.src}
              alt={selectedImage.alt ?? selectedImage.title ?? ''}
              style={styles.lightboxImage}
            />
            {selectedImage.title && (
              <div style={styles.lightboxTitle}>{selectedImage.title}</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default ImageGallery;
