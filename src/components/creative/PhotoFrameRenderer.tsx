import React from 'react';
import type { PhotoCropRect, PhotoFrameStyle } from '../../types/creative';

export const PHOTO_FRAME_OPTIONS: { id: PhotoFrameStyle; label: string }[] = [
  { id: 'polaroid', label: 'Polaroid' },
  { id: 'vintage', label: 'Vintage' },
  { id: 'film-strip', label: 'Film Strip' },
  { id: 'heart', label: 'Heart' },
  { id: 'flower', label: 'Flower' },
  { id: 'rounded', label: 'Rounded' },
  { id: 'scrapbook', label: 'Scrapbook' },
  { id: 'washi-tape', label: 'Washi Tape' },
  { id: 'postcard', label: 'Postcard' },
  { id: 'minimalist', label: 'Minimalist' },
  { id: 'hand-drawn', label: 'Hand-drawn' },
  { id: 'none', label: 'No Frame' },
];

interface PhotoFrameRendererProps {
  src: string;
  alt?: string;
  frameStyle?: PhotoFrameStyle;
  frameColor?: string;
  frameBg?: string;
  borderWidth?: number;
  caption?: string;
  date?: string;
  crop?: PhotoCropRect;
  className?: string;
}

export const PhotoFrameRenderer: React.FC<PhotoFrameRendererProps> = ({
  src,
  alt = 'Journal photo',
  frameStyle = 'polaroid',
  frameColor = '#E889A2',
  frameBg = '#FFFDF9',
  borderWidth = 3,
  caption,
  date,
  crop,
  className = '',
}) => {
  const imgStyle: React.CSSProperties = crop
    ? {
        objectFit: 'cover',
        objectPosition: `${crop.x + crop.w / 2}% ${crop.y + crop.h / 2}%`,
        transform: `scale(${Math.min(3, 100 / Math.max(25, Math.min(crop.w, crop.h)))})`,
      }
    : { objectFit: 'cover' };

  const containerStyle: React.CSSProperties = {
    backgroundColor: frameBg,
    borderColor: frameColor,
  };

  if (frameStyle === 'polaroid') {
    return (
      <div
        className={`relative rounded-sm p-2.5 pb-6 shadow-md border ${className}`}
        style={containerStyle}
      >
        <div className="aspect-square w-full overflow-hidden rounded-xs bg-neutral-100">
          <img src={src} alt={alt} className="h-full w-full" style={imgStyle} />
        </div>
        {(caption || date) && (
          <div className="mt-2 text-center">
            {caption && (
              <div className="font-hand text-base leading-tight text-[#4A3C39]">{caption}</div>
            )}
            {date && <div className="text-[10px] text-[#8D7D79]">{date}</div>}
          </div>
        )}
      </div>
    );
  }

  if (frameStyle === 'film-strip') {
    return (
      <div
        className={`relative rounded-md px-4 py-2.5 shadow-md ${className}`}
        style={{ backgroundColor: '#2D2729', border: `2px solid ${frameColor}` }}
      >
        <div className="pointer-events-none absolute inset-y-2 left-1 flex flex-col justify-between">
          {[0, 1, 2, 3, 4].map((i) => (
            <span key={i} className="h-2 w-2 rounded-xs bg-[#FDF8F2]/85" />
          ))}
        </div>
        <div className="pointer-events-none absolute inset-y-2 right-1 flex flex-col justify-between">
          {[0, 1, 2, 3, 4].map((i) => (
            <span key={i} className="h-2 w-2 rounded-xs bg-[#FDF8F2]/85" />
          ))}
        </div>
        <div className="aspect-[4/3] w-full overflow-hidden rounded-xs">
          <img src={src} alt={alt} className="h-full w-full" style={imgStyle} />
        </div>
        {caption && (
          <div className="mt-1.5 text-center font-hand text-sm text-[#FDF8F2]">{caption}</div>
        )}
      </div>
    );
  }

  if (frameStyle === 'washi-tape') {
    return (
      <div className={`relative p-2 shadow-sm ${className}`} style={containerStyle}>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-2.5 left-1/2 h-5 w-16 -translate-x-1/2 -rotate-2 opacity-90"
          style={{
            backgroundColor: frameColor,
            borderLeft: '2px dotted rgba(255,255,255,0.8)',
            borderRight: '2px dotted rgba(255,255,255,0.8)',
          }}
        />
        <div className="aspect-[4/3] w-full overflow-hidden rounded-sm">
          <img src={src} alt={alt} className="h-full w-full" style={imgStyle} />
        </div>
        {caption && (
          <div className="mt-1.5 text-center font-hand text-base text-[#4A3C39]">{caption}</div>
        )}
      </div>
    );
  }

  if (frameStyle === 'heart') {
    return (
      <div className={`relative flex flex-col items-center p-2 ${className}`}>
        <div
          className="aspect-square w-full overflow-hidden shadow-md"
          style={{
            clipPath:
              'polygon(50% 90%, 12% 55%, 4% 35%, 10% 18%, 27% 10%, 42% 16%, 50% 27%, 58% 16%, 73% 10%, 90% 18%, 96% 35%, 88% 55%)',
            backgroundColor: frameColor,
            padding: `${borderWidth + 2}px`,
          }}
        >
          <img src={src} alt={alt} className="h-full w-full" style={imgStyle} />
        </div>
        {caption && (
          <div className="mt-1 text-center font-hand text-base text-[#4A3C39]">{caption}</div>
        )}
      </div>
    );
  }

  if (frameStyle === 'flower') {
    return (
      <div
        className={`relative rounded-[2.5rem] p-2.5 shadow-md ${className}`}
        style={{
          backgroundColor: frameBg,
          border: `${borderWidth + 2}px dotted ${frameColor}`,
        }}
      >
        <div className="aspect-square w-full overflow-hidden rounded-[2rem]">
          <img src={src} alt={alt} className="h-full w-full" style={imgStyle} />
        </div>
        {caption && (
          <div className="mt-1.5 text-center font-hand text-base text-[#4A3C39]">{caption}</div>
        )}
      </div>
    );
  }

  if (frameStyle === 'postcard') {
    return (
      <div
        className={`relative rounded-md border-2 p-2.5 shadow-md ${className}`}
        style={{ backgroundColor: frameBg, borderColor: frameColor }}
      >
        <div className="mb-1.5 flex items-center justify-between text-[9px] font-bold uppercase tracking-widest text-[#8D7D79]">
          <span>POSTCARD</span>
          <span
            className="h-4 w-4 rounded-xs border border-dashed"
            style={{ borderColor: frameColor }}
          />
        </div>
        <div className="aspect-[4/3] w-full overflow-hidden rounded-xs">
          <img src={src} alt={alt} className="h-full w-full" style={imgStyle} />
        </div>
        {(caption || date) && (
          <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#4A3C39]">
            <span className="font-hand text-sm">{caption}</span>
            <span className="text-[10px] text-[#8D7D79]">{date}</span>
          </div>
        )}
      </div>
    );
  }

  if (frameStyle === 'vintage') {
    return (
      <div
        className={`relative rounded-sm p-3 shadow-md ${className}`}
        style={{
          backgroundColor: '#F6EBD9',
          border: `${borderWidth}px double ${frameColor}`,
        }}
      >
        <div className="aspect-[4/3] w-full overflow-hidden sepia-[.25]">
          <img src={src} alt={alt} className="h-full w-full" style={imgStyle} />
        </div>
        {caption && (
          <div className="mt-1.5 text-center font-hand text-base text-[#5C4536]">{caption}</div>
        )}
      </div>
    );
  }

  if (frameStyle === 'scrapbook') {
    return (
      <div
        className={`relative rounded-lg p-2.5 shadow-md ${className}`}
        style={{
          backgroundColor: frameBg,
          border: `${borderWidth}px dashed ${frameColor}`,
        }}
      >
        <div className="aspect-[4/3] w-full overflow-hidden rounded-sm">
          <img src={src} alt={alt} className="h-full w-full" style={imgStyle} />
        </div>
        {caption && (
          <div className="mt-1.5 text-center font-hand text-base text-[#4A3C39]">{caption}</div>
        )}
      </div>
    );
  }

  if (frameStyle === 'hand-drawn') {
    return (
      <div
        className={`relative p-2.5 shadow-sm ${className}`}
        style={{
          backgroundColor: frameBg,
          border: `${borderWidth}px solid #4A3C39`,
          borderRadius: '18px 24px 16px 22px',
        }}
      >
        <div className="aspect-[4/3] w-full overflow-hidden rounded-xl">
          <img src={src} alt={alt} className="h-full w-full" style={imgStyle} />
        </div>
        {caption && (
          <div className="mt-1.5 text-center font-hand text-base text-[#4A3C39]">{caption}</div>
        )}
      </div>
    );
  }

  if (frameStyle === 'rounded') {
    return (
      <div
        className={`relative overflow-hidden rounded-3xl p-1.5 shadow-md ${className}`}
        style={{ backgroundColor: frameBg, border: `${borderWidth}px solid ${frameColor}` }}
      >
        <div className="aspect-square w-full overflow-hidden rounded-2xl">
          <img src={src} alt={alt} className="h-full w-full" style={imgStyle} />
        </div>
        {caption && (
          <div className="mt-1 text-center font-hand text-sm text-[#4A3C39]">{caption}</div>
        )}
      </div>
    );
  }

  if (frameStyle === 'minimalist') {
    return (
      <div
        className={`relative p-2 shadow-xs ${className}`}
        style={{ backgroundColor: frameBg, border: `1px solid ${frameColor}` }}
      >
        <div className="aspect-[4/3] w-full overflow-hidden">
          <img src={src} alt={alt} className="h-full w-full" style={imgStyle} />
        </div>
        {caption && (
          <div className="mt-1 text-center text-[11px] font-semibold text-[#4A3C39]">
            {caption}
          </div>
        )}
      </div>
    );
  }

  // 'none'
  return (
    <div className={`overflow-hidden rounded-lg ${className}`}>
      <img src={src} alt={alt} className="h-full w-full" style={imgStyle} />
    </div>
  );
};
