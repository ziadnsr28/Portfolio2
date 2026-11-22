import React, { useRef, useState, useEffect } from 'react';
import { Mood, ALL_MOODS, AvatarProps } from '../../types/avatar';
import { useAvatar } from '../../hooks/useAvatar';

// 2 scene moods have different framing and crossfade over 250ms
const SCENE_MOODS: Mood[] = ['wave', 'laptop'];

export interface ExtendedAvatarProps extends AvatarProps {
  moodOverride?: Mood;
}

export const Avatar: React.FC<ExtendedAvatarProps> = ({
  className = '',
  size = '100%',
  onMoodChange,
  moodOverride,
  ...behaviors
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const {
    currentMood: engineMood,
    currentSource,
    currentPriority,
    setMood,
    clearMoodSource,
    parallax,
    isReducedMotion,
    handlers,
  } = useAvatar(containerRef, behaviors);

  const [failedMoods, setFailedMoods] = useState<{ [key in Mood]?: boolean }>({});

  // Sync moodOverride if passed from outside
  useEffect(() => {
    if (moodOverride) {
      setMood(moodOverride, { priority: 999, source: 'prop-override' });
    } else {
      clearMoodSource('prop-override');
    }
  }, [moodOverride, setMood, clearMoodSource]);

  const currentMood = moodOverride || engineMood;

  // Notify parent if callback provided
  useEffect(() => {
    onMoodChange?.(currentMood, currentSource, currentPriority);
  }, [currentMood, currentSource, currentPriority, onMoodChange]);

  // Preload and decode all 11 mood images on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;

    ALL_MOODS.forEach((mood) => {
      const img = new Image();
      img.src = `/avatar/${mood}.webp`;

      if (img.decode) {
        img
          .decode()
          .catch((err) => {
            console.warn(`[Avatar] Failed to decode image for mood "${mood}":`, err);
            setFailedMoods((prev) => ({ ...prev, [mood]: true }));
          });
      } else {
        img.onerror = () => {
          console.warn(`[Avatar] Failed to load image for mood "${mood}"`);
          setFailedMoods((prev) => ({ ...prev, [mood]: true }));
        };
      }
    });
  }, []);

  const containerStyle: React.CSSProperties = {
    width: typeof size === 'number' ? `${size}px` : size,
    // 921 x 1152 aspect ratio is 4:5
    aspectRatio: '921 / 1152',
    transform:
      !behaviors.enableParallax || isReducedMotion
        ? 'none'
        : `translate3d(${parallax.x}px, ${parallax.y}px, 0) rotate(${parallax.rotate}deg)`,
    transition: 'transform 0.15s ease-out',
  };

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label="Cartoon avatar of Ziad"
      style={containerStyle}
      className={`relative select-none pointer-events-auto overflow-hidden ${className}`}
      {...handlers}
    >
      {ALL_MOODS.map((mood) => {
        const isCurrent = currentMood === mood;
        const isScene = SCENE_MOODS.includes(mood);
        const hasFailed = failedMoods[mood];

        // Transition: Face moods instant (0s), Scene moods crossfade over 250ms (unless reduced motion)
        const transition = isReducedMotion
          ? 'none'
          : isScene
          ? 'opacity 250ms ease-in-out'
          : 'none';

        return (
          <div
            key={mood}
            data-mood={mood}
            style={{
              position: 'absolute',
              inset: 0,
              opacity: isCurrent ? 1 : 0,
              visibility: isCurrent || isScene ? 'visible' : 'hidden',
              transition,
              pointerEvents: 'none',
              zIndex: isCurrent ? 2 : 1,
            }}
            className="w-full h-full"
          >
            {hasFailed ? (
              <div className="w-full h-full flex flex-col items-center justify-center bg-red-950/40 border border-red-500/50 p-4 text-center">
                <span className="text-red-400 font-mono text-xs font-bold uppercase tracking-wider">
                  Missing Asset
                </span>
                <span className="text-red-300 font-mono text-[10px] mt-1">
                  /avatar/{mood}.webp
                </span>
              </div>
            ) : (
              <img
                src={`/avatar/${mood}.webp`}
                alt=""
                aria-hidden="true"
                width={921}
                height={1152}
                className="w-full h-full object-contain object-bottom pointer-events-none select-none"
                loading="eager"
                onError={() => {
                  console.warn(`[Avatar] <img> onError for mood "${mood}"`);
                  setFailedMoods((prev) => ({ ...prev, [mood]: true }));
                }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
};

export default Avatar;
