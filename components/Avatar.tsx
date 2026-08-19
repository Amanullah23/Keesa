"use client";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUser } from "@fortawesome/free-solid-svg-icons";

type Props = {
  src?: string | null;
  size?: number; // px
  className?: string;
};

export default function Avatar({ src, size = 44, className = "" }: Props) {
  const dimension = { width: size, height: size };

  if (src) {
    return (
      <img
        src={src}
        alt="Avatar"
        style={dimension}
        className={`rounded-full object-cover shadow-soft ${className}`}
      />
    );
  }

  return (
    <div
      style={dimension}
      className={`rounded-full bg-cream-200 dark:bg-dark-surfaceAlt flex items-center justify-center text-ink-300 dark:text-dark-textFaint shadow-soft shrink-0 ${className}`}
    >
      <FontAwesomeIcon icon={faUser} style={{ fontSize: size * 0.42 }} />
    </div>
  );
}
