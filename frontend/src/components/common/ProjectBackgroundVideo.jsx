// Bu proje tamamen Whykthor GSV taraf─▒ndan yap─▒lm─▒┼ƒt─▒r.
import React from 'react';

import { cn } from '@/lib/utils';
import { getShellBackgroundOption } from '@/lib/shellBackground';
import { useUserShellBackgroundPreference } from '@/lib/userShellBackground';

export default function ProjectBackgroundVideo({
  className,
  contentClassName,
  videoClassName,
  overlayClassName,
  profileKey,
  mode,
  assetId,
  forceStatic = false,
  children,
}) {
  const profilePreference = useUserShellBackgroundPreference(profileKey);
  const resolvedMode = forceStatic ? 'estatico' : (mode || profilePreference.backgroundMode);
  const resolvedOption = getShellBackgroundOption(
    resolvedMode,
    assetId || profilePreference.backgroundAssetId,
  );
  const useStaticBackground = resolvedOption?.assetType === 'image';
  const useSolidBackground = resolvedOption?.assetType === 'solid';

  return (
    <div className={cn('relative isolate overflow-hidden', className)}>
      {useStaticBackground ? (
        <img
          key={resolvedOption?.id || 'fallback'}
          src={resolvedOption.source}
          alt=""
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute inset-0 h-full w-full object-cover',
            videoClassName
          )}
        />
      ) : useSolidBackground ? (
        <div
          key={resolvedOption?.id || 'fallback'}
          aria-hidden="true"
          className={cn('pointer-events-none absolute inset-0', videoClassName)}
          style={{ backgroundColor: resolvedOption.source }}
        />
      ) : (
        <video
          key={resolvedOption?.id || 'fallback'}
          className={cn(
            'pointer-events-none absolute inset-0 h-full w-full object-cover',
            videoClassName
          )}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
        >
          <source src={resolvedOption?.source} type={resolvedOption?.mimeType || 'video/webm'} />
        </video>
      )}

      {overlayClassName ? (
        <div
          aria-hidden="true"
          className={cn('pointer-events-none absolute inset-0', overlayClassName)}
        />
      ) : null}

      <div className={cn('relative z-10', contentClassName)}>
        {children}
      </div>
    </div>
  );
}
