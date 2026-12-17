import React from "react";
import styles from "./BottleButton.module.css";

interface BottleButtonProps {
  hasUnread: boolean;
  onClick: () => void;
}

export const BottleButton: React.FC<BottleButtonProps> = ({
  hasUnread,
  onClick,
}) => {
  return (
    <button
      type="button"
      className={styles.button}
      onClick={onClick}
      aria-label="海からの便りを開く"
    >
      <svg
        className={styles.icon}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M10 3h4v2.5l2.5 3.2A3 3 0 0 1 17 10.5V19a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-8.5a3 3 0 0 1 .5-1.8L10 5.5V3z" />
        <path d="M9.5 3h5" />
        <path d="M10 14c1.2-.8 2.8.8 4 0" />
      </svg>
      <span>海からの便り</span>
      {hasUnread && <span className={styles.unreadDot} title="新しい便りが届いています" />}
    </button>
  );
};
