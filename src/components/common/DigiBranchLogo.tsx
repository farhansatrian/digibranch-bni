import React from 'react';

interface DigiBranchLogoProps {
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Official "wondr by BNI" style stacked lockup:
 *   digibranch
 *        by [Logo BNI]
 */
export const DigiBranchLogo: React.FC<DigiBranchLogoProps> = ({ size = 'md' }) => {
  const styles = {
    sm: {
      title: 'text-[22px] sm:text-[24px]',
      rowMargin: 'mt-0.5',
      by: 'text-[11px]',
      logoHeight: 'h-[13px] sm:h-[14px]',
      gap: 'gap-1.5',
    },
    md: {
      title: 'text-[28px]',
      rowMargin: 'mt-1',
      by: 'text-xs',
      logoHeight: 'h-[16px]',
      gap: 'gap-1.5',
    },
    lg: {
      title: 'text-[42px] sm:text-[56px]',
      rowMargin: 'mt-1.5 sm:mt-2',
      by: 'text-sm sm:text-[17px]',
      logoHeight: 'h-[22px] sm:h-[26px]',
      gap: 'gap-2 sm:gap-2.5',
    },
  }[size];

  return (
    <div className="inline-flex flex-col items-end select-none">
      <div className={`font-extrabold tracking-[-0.035em] leading-none ${styles.title}`}>
        <span className="text-[#FF8500]">digi</span>
        <span className="text-[#005E6A]">branch</span>
      </div>
      <div className={`flex items-center ${styles.rowMargin} ${styles.gap}`}>
        <span className={`font-medium leading-none text-[#757575] ${styles.by}`}>by</span>
        <img
          src="/logo-bni.png"
          alt="BNI"
          className={`w-auto object-contain ${styles.logoHeight}`}
        />
      </div>
    </div>
  );
};
