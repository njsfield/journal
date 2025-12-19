import { useEffect, useState } from 'react';
import * as styles from './promptModal.css';

interface PromptModalProps {
  prompt: string;
  promptId: string;
  onAcknowledge: () => void;
  onDismiss: () => void;
}

export function PromptModal({ prompt, promptId, onAcknowledge, onDismiss }: PromptModalProps) {
  const [isOpen, setIsOpen] = useState(true);

  useEffect(() => {
    setIsOpen(true);
  }, [promptId]);

  const handleAcknowledge = () => {
    setIsOpen(false);
    onAcknowledge();
  };

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      setIsOpen(false);
      onDismiss();
    }
  };

  if (!isOpen) return null;

  return (
    <div className={styles.overlay} onClick={handleOverlayClick} data-testid="prompt-modal-overlay">
      <div className={styles.modal} data-testid="prompt-modal">
        <div className={styles.header}>
          <h2 className={styles.title} data-testid="prompt-modal-title">
            Today's Reflection Prompt
          </h2>
        </div>
        <div className={styles.content}>
          <p className={styles.prompt} data-testid="prompt-modal-text">
            {prompt}
          </p>
        </div>
        <div className={styles.footer}>
          <button
            className={styles.acknowledgeButton}
            onClick={handleAcknowledge}
            data-testid="prompt-modal-acknowledge"
          >
            Acknowledge
          </button>
        </div>
      </div>
    </div>
  );
}
