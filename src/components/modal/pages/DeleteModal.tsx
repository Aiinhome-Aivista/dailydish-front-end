import React, { useEffect, useState } from 'react';
import { Loader2, X, AlertTriangle } from 'lucide-react';
import  type { DeleteModalProps } from '../types/delete';

const DeleteModal: React.FC<DeleteModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  description,
  isLoading = false,
}) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsVisible(true);
      document.body.style.overflow = 'hidden';
    } else {
      const timer = setTimeout(() => setIsVisible(false), 300);
      document.body.style.overflow = 'unset';
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!isVisible && !isOpen) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-all duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
        onClick={isLoading ? undefined : onClose}
      />

      {/* Modal Content */}
      <div
        className={`
                    relative w-full max-w-md bg-[#FFFBF5] rounded-3xl shadow-2xl 
                    transform transition-all duration-300 overflow-hidden
                    border border-[#C2410C]/10
                    ${isOpen ? 'scale-100 translate-y-0' : 'scale-95 translate-y-4'}
                `}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-[#C2410C]/10">
          <div className="flex items-center gap-3 text-[#C2410C]">
            <div className="p-2 bg-brand-beige rounded-full">
              <AlertTriangle className="w-5 h-5 text-brand-accent" />
            </div>
            <h3 className="text-xl font-bold">{title}</h3>
          </div>
          <button
            onClick={onClose}
            disabled={isLoading}
            className="p-2 text-[#9C6644] hover:text-[#C2410C] hover:bg-[#C2410C]/5 rounded-full transition-colors disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          <p className="text-lg font-medium text-[#C2410C] mb-2">
            {message}
          </p>
          {description && (
            <p className="text-sm text-[#9C6644] leading-relaxed">
              {description}
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 pt-2 flex gap-3">
          <button
            onClick={onClose}
            disabled={isLoading}
            className="flex-1 px-4 py-3 rounded-xl font-bold text-[#C2410C] bg-[#C2410C]/5 hover:bg-[#C2410C]/10 transition-colors disabled:opacity-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isLoading}
            className="flex-1 px-4 py-3 rounded-xl font-bold text-brand-beige bg-brand-dark hover:bg-brand-accent shadow-lg shadow-red-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
          >
            {isLoading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                <span>Deleting...</span>
              </>
            ) : (
              <span>Delete</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteModal;