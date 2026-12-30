import React from 'react';

const Skeleton = ({ className = '', style, as: Tag = 'span' }) => (
  <Tag className={`skeleton ${className}`} style={style} aria-hidden="true" />
);

export default Skeleton;
