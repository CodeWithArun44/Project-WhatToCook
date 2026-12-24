import React, { useState } from 'react';
import type { IngredientDef } from '../types';

interface IngredientImageProps {
  ingredient?: IngredientDef;
  sizeClass?: string;
}

export const IngredientImage: React.FC<IngredientImageProps> = ({
  ingredient,
  sizeClass = 'w-5 h-5',
}) => {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  if (!ingredient?.image || failed) {
    return (
      <span className="inline-flex items-center justify-center shrink-0" aria-hidden="true">
        {ingredient?.emoji ?? '🥗'}
      </span>
    );
  }

  const base = import.meta.env.BASE_URL || '/';
  const src = `${base}${ingredient.image}`;

  return (
    <img
      src={src}
      alt={ingredient.name}
      loading="lazy"
      onLoad={() => setLoaded(true)}
      onError={() => setFailed(true)}
      className={`${sizeClass} rounded-md object-cover shrink-0 transition-opacity duration-200 ${
        loaded ? 'opacity-100' : 'opacity-60 blur-[1px]'
      }`}
    />
  );
};
