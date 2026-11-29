import React from 'react';
import type { BrollPhoto } from '../assets/broll';
import { CARD_FRAME } from '../lib/styles';

/**
 * One of the club's photos, cropped to whatever box the caller gives it.
 *
 * The caller owns the box (an aspect ratio or a height on `className`); this
 * owns the crop. `object-cover` fills the box and the photo's own `focal` point
 * decides what survives the crop, so a call site never has to know where the
 * people are in the frame.
 *
 * Flat like every other surface on the site — the shared card radius, no
 * stroke, no shadow. The sand fill shows only while the bytes are in flight,
 * so a slow connection sees a placeholder in the photo's exact shape rather
 * than a hole.
 */

interface PhotoProps {
  photo: BrollPhoto;
  /** Sizing and layout for the frame — e.g. `aspect-[4/3] w-full`. */
  className?: string;
  /**
   * Above-the-fold: load eagerly at high priority. Leave off everywhere else —
   * lazy is the right default for every photo a visitor has to scroll to.
   */
  priority?: boolean;
}

export const Photo: React.FC<PhotoProps> = ({ photo, className = '', priority = false }) => (
  <div className={`relative overflow-hidden bg-[#F3E9DC] ${CARD_FRAME} ${className}`}>
    <img
      src={photo.src}
      alt={photo.alt}
      width={photo.width}
      height={photo.height}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding="async"
      draggable={false}
      className="absolute inset-0 h-full w-full object-cover"
      style={{ objectPosition: photo.focal }}
    />
  </div>
);
