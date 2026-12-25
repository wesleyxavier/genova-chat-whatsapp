export interface ChurchFamilyLogoProps {
  variant: 'badge' | 'bubble';
  className?: string;
}

export function ChurchFamilyLogo({ variant, className = '' }: ChurchFamilyLogoProps) {
  if (variant === 'badge') {
    return (
      <svg
        width="24"
        height="24"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
      >
        <path d="M15.2 4.5H16.8V7.6H18.8V9.2H16.8V10.4H15.2V9.2H13.2V7.6H15.2V4.5Z" fill="#F59E0B" />
        <path
          d="M16 8.8C12.5 12 8.2 15.2 4.2 17C8.2 15.8 12.6 12.8 16 10.2C19.8 13.4 24.4 16 28.4 16.4C24.8 14.5 20.1 12.2 16 8.8Z"
          fill="#F59E0B"
        />
        <path
          d="M18.6 9.6C21 10.8 23.6 12 25.8 12.6C23.5 12.4 20.9 11.4 18.6 9.6Z"
          fill="#F59E0B"
        />
        <circle cx="13.2" cy="14.8" r="1.7" fill="#008B7D" />
        <path
          d="M10.4 20.5C10.4 18.2 11.4 17 13.2 17C15 17 16 18.2 16 20.5L14.8 26H13.6L13.2 21.8L12.8 26H11.6L10.4 20.5Z"
          fill="#008B7D"
        />
        <circle cx="18.8" cy="15.4" r="1.55" fill="#F56A00" />
        <path
          d="M16.2 20.2C16.4 18.2 17.3 17.4 18.8 17.4C20.3 17.4 21.2 18.2 21.4 20.2L21.9 23.4H19.9L19.6 26H18.1L17.8 23.4H15.8L16.2 20.2Z"
          fill="#F56A00"
        />
        <circle cx="8.6" cy="20.4" r="1.2" fill="#F5A600" />
        <path
          d="M6.4 19.6L8 21.8H9.3L10.8 19.6L10 22.8L10.3 26H9.2L8.7 23.6L8.2 26H7.1L7.4 22.8L6.4 19.6Z"
          fill="#F5A600"
        />
        <circle cx="23.4" cy="20.4" r="1.2" fill="#F5A600" />
        <path
          d="M21.2 19.6L22.7 21.8H24L25.6 19.6L24.6 22.8L24.9 26H23.8L23.4 23.6L22.9 26H21.8L22.1 22.8L21.2 19.6Z"
          fill="#F5A600"
        />
        <ellipse cx="16" cy="26.4" rx="10.5" ry="0.7" fill="#F59E0B" />
      </svg>
    );
  }

  return (
    <svg
      width="42"
      height="42"
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M20 3.5C10.887 3.5 3.5 10.35 3.5 18.8C3.5 22.86 5.21 26.54 8.0 29.28C7.71 31.30 6.77 33.65 5.65 35.34C5.32 35.84 5.75 36.50 6.34 36.37C9.10 35.78 11.93 34.63 13.92 33.36C15.82 33.84 17.88 34.1 20 34.1C29.113 34.1 36.5 27.25 36.5 18.8C36.5 10.35 29.113 3.5 20 3.5Z"
        fill="#FFFFFF"
      />
      <g className="chatbot-logo-roof">
        <path
          className="chatbot-logo-cross"
          d="M19.3 6.8H20.7V9.3H22.4V10.6H20.7V11.6H19.3V10.6H17.6V9.3H19.3V6.8Z"
          fill="#F59E0B"
        />
        <path
          d="M20 10.3C17.0 13.0 13.3 15.7 9.8 17.2C13.3 16.2 17.1 13.6 20 11.4C23.2 14.1 27.1 16.4 30.5 16.7C27.5 15.1 23.5 13.2 20 10.3Z"
          fill="#F59E0B"
        />
        <path
          d="M22.2 10.9C24.2 11.9 26.4 12.9 28.3 13.4C26.3 13.3 24.1 12.4 22.2 10.9Z"
          fill="#F59E0B"
        />
      </g>
      <g className="chatbot-logo-family">
        <circle cx="17.6" cy="15.4" r="1.45" fill="#008B7D" />
        <path
          d="M15.2 20.2C15.2 18.3 16.1 17.3 17.6 17.3C19.1 17.3 20.0 18.3 20.0 20.2L19.0 24.8H18.0L17.6 21.3L17.2 24.8H16.2L15.2 20.2Z"
          fill="#008B7D"
        />
        <circle cx="22.4" cy="15.9" r="1.35" fill="#F56A00" />
        <path
          d="M20.2 20.0C20.4 18.3 21.1 17.6 22.4 17.6C23.7 17.6 24.4 18.3 24.6 20.0L25.0 22.7H23.3L23.1 24.8H21.8L21.5 22.7H19.8L20.2 20.0Z"
          fill="#F56A00"
        />
        <circle cx="13.7" cy="20.1" r="1.0" fill="#F5A600" />
        <path
          d="M11.8 19.5L13.2 21.3H14.3L15.5 19.5L14.8 22.2L15.1 24.8H14.2L13.8 22.8L13.3 24.8H12.4L12.7 22.2L11.8 19.5Z"
          fill="#F5A600"
        />
        <circle cx="26.3" cy="20.1" r="1.0" fill="#F5A600" />
        <path
          d="M24.4 19.5L25.7 21.3H26.8L28.2 19.5L27.3 22.2L27.6 24.8H26.7L26.3 22.8L25.9 24.8H25.0L25.2 22.2L24.4 19.5Z"
          fill="#F5A600"
        />
        <ellipse cx="20" cy="25.2" rx="8.8" ry="0.6" fill="#F59E0B" />
      </g>
    </svg>
  );
}
