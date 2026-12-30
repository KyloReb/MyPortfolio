import React, { useState, useCallback, useEffect, lazy, Suspense } from 'react';
import DelayedSkeleton from '../shared/DelayedSkeleton';
import { ModalSkeleton } from '../shared/SectionSkeletons';
import './FloatingChat.css';

const ChatModal = lazy(() => import('./ChatModal'));

const FloatingChat = () => {
  const [showTooltip, setShowTooltip] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [contactVisible, setContactVisible] = useState(false);
  const [showChat, setShowChat] = useState(true);

  const openModal = useCallback(() => setModalOpen(true), []);
  const closeModal = useCallback(() => setModalOpen(false), []);

  useEffect(() => {
    const updateChatVisibility = () => {
      if (window.innerWidth > 768) {
        setShowChat(true);
        return;
      }
      const hero = document.getElementById('home');
      const threshold = hero ? hero.offsetTop + hero.offsetHeight - 140 : 600;
      setShowChat(window.scrollY > threshold);
    };
    updateChatVisibility();
    window.addEventListener('scroll', updateChatVisibility, { passive: true });
    window.addEventListener('resize', updateChatVisibility);
    return () => {
      window.removeEventListener('scroll', updateChatVisibility);
      window.removeEventListener('resize', updateChatVisibility);
    };
  }, []);

  useEffect(() => {
    const contactSection = document.getElementById('contact');
    if (!contactSection || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => setContactVisible(entry.isIntersecting),
      { rootMargin: '0px 0px -20% 0px', threshold: 0.05 }
    );
    observer.observe(contactSection);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div className={`floating-chat-wrapper ${(contactVisible || !showChat) ? 'is-hidden' : ''}`}>
        {showTooltip && (
          <div className="floating-chat-tooltip" role="tooltip">
            Send a message
          </div>
        )}
        <button
          type="button"
          className="floating-chat-btn"
          onClick={openModal}
          onMouseEnter={() => setShowTooltip(true)}
          onMouseLeave={() => setShowTooltip(false)}
          onFocus={() => setShowTooltip(true)}
          onBlur={() => setShowTooltip(false)}
          aria-label="Send a message"
          aria-haspopup="dialog"
        >
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
        </button>
      </div>
      {modalOpen && (
        <Suspense fallback={<DelayedSkeleton><ModalSkeleton /></DelayedSkeleton>}>
          <ChatModal isOpen={modalOpen} onClose={closeModal} />
        </Suspense>
      )}
    </>
  );
};

export default FloatingChat;
