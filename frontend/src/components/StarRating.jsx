import React, { useState } from 'react';

// readonly: just display stars
// interactive: allow selection, calls onChange(value)
export default function StarRating({ value = 0, onChange, readonly = false }) {
  const [hovered, setHovered] = useState(0);

  const display = readonly ? value : (hovered || value);

  return (
    <span className="stars">
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          className={`star${display >= star ? ' filled' : ''}${readonly ? ' readonly' : ''}`}
          onClick={() => !readonly && onChange && onChange(star)}
          onMouseEnter={() => !readonly && setHovered(star)}
          onMouseLeave={() => !readonly && setHovered(0)}
        >
          ★
        </span>
      ))}
    </span>
  );
}
