import React from 'react';
import { LOGO } from '../assets/images';

interface UESLogoProps {
  className?: string;
  showText?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  textColor?: string;
  /**
   * Extra classes for the wordmark beside the mark, e.g. responsive visibility
   * (`hidden sm:flex`) so a tight header can drop it at some widths.
   */
  wordmarkClassName?: string;
}

export const UESLogo: React.FC<UESLogoProps> = ({
  className = '',
  showText = true,
  size = 'md',
  textColor = 'text-[#2D0A0C]',
  wordmarkClassName = '',
}) => {
  const sizeMap = {
    sm: { imgSize: 'h-7 w-7', text: 'text-xs' },
    md: { imgSize: 'h-9 w-9', text: 'text-sm' },
    lg: { imgSize: 'h-12 w-12', text: 'text-base' },
    xl: { imgSize: 'h-14 w-14', text: 'text-lg' },
  };

  const dim = sizeMap[size];

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      {/* Visual Logo Mark: JPEG Image */}
      <img
        src={LOGO.jpeg}
        alt="UES Logo"
        className={`${dim.imgSize} object-contain rounded-lg shrink-0 transition-transform duration-300 hover:scale-105`}
      />

      {/* Clean Tagline beside logo mark */}
      {showText && size !== 'sm' && (
        <div className={`flex flex-col justify-center leading-tight border-l-2 border-[#1C1817] pl-2.5 ${wordmarkClassName}`}>
          <span className={`font-black tracking-tight ${dim.text} ${textColor}`}>
            Undergraduate Economics
          </span>
          <span className="text-[10px] font-bold tracking-widest uppercase text-[#B03A40]">
            Society
          </span>
        </div>
      )}
    </div>
  );
};

