
import React from 'react';

const LogoIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    className={className}
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M10 10 H 90 V 90 H 10 Z"
      stroke="url(#grad1)"
      strokeWidth="4"
      fill="none"
    />
    <path
      d="M25 75 C 40 40, 60 40, 75 75"
      stroke="url(#grad2)"
      strokeWidth="3"
      fill="none"
    />
    <path
      d="M30 30 Q 50 15, 70 30"
      stroke="url(#grad2)"
      strokeWidth="3"
      fill="none"
    />
    <path
      d="M20 50 H 40"
      stroke="url(#grad2)"
      strokeWidth="3"
      fill="none"
    />
    <path
      d="M60 50 H 80"
      stroke="url(#grad2)"
      strokeWidth="3"
      fill="none"
    />
    <defs>
      <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style={{ stopColor: '#4f46e5', stopOpacity: 1 }} />
        <stop offset="100%" style={{ stopColor: '#7c3aed', stopOpacity: 1 }} />
      </linearGradient>
      <linearGradient id="grad2" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style={{ stopColor: '#a78bfa', stopOpacity: 1 }} />
        <stop offset="100%" style={{ stopColor: '#c4b5fd', stopOpacity: 1 }} />
      </linearGradient>
    </defs>
  </svg>
);

export default LogoIcon;
