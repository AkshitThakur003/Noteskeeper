import React from 'react'

const NestIcon = ({ className = "w-6 h-6", color = "currentColor" }) => {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Nest base */}
      <path
        d="M4 18C4 18 6 16 8 16C10 16 12 18 12 18C12 18 10 16 8 16C6 16 4 18 4 18Z"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      {/* Nest sides */}
      <path
        d="M4 18C4 18 5 14 8 14C11 14 12 18 12 18"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <path
        d="M4 18C4 18 5 20 8 20C11 20 12 18 12 18"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      {/* Eggs/Notes inside nest */}
      <ellipse
        cx="7"
        cy="16"
        rx="1.5"
        ry="2"
        fill={color}
        opacity="0.6"
      />
      <ellipse
        cx="9"
        cy="16"
        rx="1.5"
        ry="2"
        fill={color}
        opacity="0.6"
      />
      {/* Small decorative lines */}
      <path
        d="M3 18L2 20"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M13 18L14 20"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

export default NestIcon

