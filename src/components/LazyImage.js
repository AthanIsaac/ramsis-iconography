import React, { useState } from 'react';
import ResponsiveImage from './ResponsiveImage';

const LazyImage = ({
  src,
  alt,
  wrapperClassName = '',
  imgClassName = '',
  imgStyle,
  sizes = '(max-width: 768px) 100vw, 50vw',
  priority = false,
}) => {
  const [loaded, setLoaded] = useState(false);
  const done = () => setLoaded(true);

  return (
    <div className={`lazy-wrap${loaded ? ' lazy-loaded' : ''}${wrapperClassName ? ' ' + wrapperClassName : ''}`}>
      {!loaded && <div className="lazy-shimmer" aria-hidden="true" />}
      <ResponsiveImage
        src={src}
        alt={alt}
        sizes={sizes}
        className={imgClassName}
        style={imgStyle}
        priority={priority}
        onLoad={done}
        onError={done}
      />
    </div>
  );
};

export default LazyImage;
