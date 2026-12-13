import { useId } from 'react';
import { Star } from 'lucide-react';

interface StarRatingProps {
  value?: number;
  onChange?: (nextRating: number | undefined) => void;
  readonly?: boolean;
  size?: 'sm' | 'md';
  label?: string;
}

export function StarRating({
  value = 0,
  onChange,
  readonly = false,
  size = 'md',
  label = 'Rating',
}: StarRatingProps) {
  const clipPrefix = useId();
  const iconSize = size === 'sm' ? 'h-4 w-4' : 'h-6 w-6';

  const renderStarVisual = (starIndex: number) => {
    const fillRatio = Math.max(0, Math.min(1, value - (starIndex - 1)));
    const clipId = `${clipPrefix}-half-${starIndex}`;

    if (fillRatio >= 1) {
      return (
        <Star
          className={`${iconSize} fill-star text-star`}
          aria-hidden="true"
        />
      );
    }

    if (fillRatio >= 0.5) {
      return (
        <svg
          viewBox="0 0 24 24"
          className={iconSize}
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <defs>
            <clipPath id={clipId}>
              <rect x="0" y="0" width="12" height="24" />
            </clipPath>
          </defs>
          <polygon
            points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"
            className="text-border"
          />
          <polygon
            points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"
            clipPath={`url(#${clipId})`}
            className="fill-star text-star"
          />
          <polygon
            points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"
            className="text-star"
          />
        </svg>
      );
    }

    return (
      <Star className={`${iconSize} text-border`} aria-hidden="true" />
    );
  };

  if (readonly) {
    return (
      <div
        className="inline-flex items-center gap-0.5"
        aria-label={value > 0 ? `${label}: ${value} out of 5 stars` : `${label}: unrated`}
      >
        {[1, 2, 3, 4, 5].map((star) => (
          <span key={star}>{renderStarVisual(star)}</span>
        ))}
        {value > 0 && (
          <span className="ml-1.5 text-xs font-medium text-ink-muted">
            {value.toFixed(1).replace(/\.0$/, '')}
          </span>
        )}
      </div>
    );
  }

  const handleSelect = (selected: number) => {
    if (!onChange) return;
    if (value === selected) {
      onChange(undefined);
    } else {
      onChange(selected);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div
        role="group"
        aria-label={label}
        className="inline-flex items-center gap-0.5"
      >
        {[1, 2, 3, 4, 5].map((star) => {
          const halfVal = star - 0.5;
          const fullVal = star;
          return (
            <div
              key={star}
              className="relative flex h-11 w-9 items-center justify-center"
            >
              {renderStarVisual(star)}
              <button
                type="button"
                onClick={() => handleSelect(halfVal)}
                aria-label={`Rate ${halfVal} out of 5 stars`}
                aria-pressed={value === halfVal}
                className="absolute inset-y-0 left-0 w-1/2 cursor-pointer rounded-l-md focus-visible:outline-2 focus-visible:outline-accent"
              />
              <button
                type="button"
                onClick={() => handleSelect(fullVal)}
                aria-label={`Rate ${fullVal} out of 5 stars`}
                aria-pressed={value === fullVal}
                className="absolute inset-y-0 right-0 w-1/2 cursor-pointer rounded-r-md focus-visible:outline-2 focus-visible:outline-accent"
              />
            </div>
          );
        })}
      </div>
      <span className="text-sm text-ink-muted">
        {value > 0 ? `${value} / 5` : 'No rating'}
      </span>
      {value > 0 && onChange && (
        <button
          type="button"
          onClick={() => onChange(undefined)}
          className="min-h-[36px] rounded-lg px-2 text-xs font-medium text-ink-muted underline-offset-2 hover:text-ink hover:underline"
        >
          Clear
        </button>
      )}
    </div>
  );
}
