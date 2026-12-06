import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
}

export function Card({
  children,
  className = '',
  interactive = false,
  ...props
}: CardProps) {
  return (
    <div
      className={`ks-card ${interactive ? 'ks-card-interactive' : ''} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
