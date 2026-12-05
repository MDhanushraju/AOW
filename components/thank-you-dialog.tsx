"use client";

import * as React from "react";
import { useRef } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
} from "@/components/ui/dialog";

export interface ThankYouDetail {
  label: string;
  value: string;
}

export interface ThankYouDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  message: string;
  details?: ThankYouDetail[];
  buttonText?: string;
  onClose?: () => void;
  returnFocusRef?: React.RefObject<HTMLElement | null>;
}

export default function ThankYouDialog({
  open,
  onOpenChange,
  title,
  message,
  details,
  buttonText = "Close",
  onClose,
  returnFocusRef,
}: ThankYouDialogProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const handleOpenChange = (nextOpen: boolean) => {
    onOpenChange(nextOpen);
    if (!nextOpen) {
      onClose?.();
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogPortal>
        <DialogOverlay className="z-[100] bg-black/60 data-[state=open]:duration-200 data-[state=closed]:duration-150 motion-reduce:animate-none" />
        <DialogPrimitive.Content
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            closeButtonRef.current?.focus();
          }}
          onCloseAutoFocus={(event) => {
            if (returnFocusRef?.current) {
              event.preventDefault();
              returnFocusRef.current.focus();
            }
          }}
          className="fixed inset-0 z-[100] m-auto h-fit max-h-[90vh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-xl border border-gray-100 bg-white p-6 text-center text-gray-900 shadow-2xl outline-none sm:p-8 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=open]:[animation-duration:250ms] data-[state=closed]:[animation-duration:180ms] ease-out motion-reduce:animate-none"
        >
          <DialogClose className="absolute right-4 top-4 rounded-sm p-1 text-gray-500 opacity-80 transition-opacity hover:text-gray-900 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00a8e8] focus-visible:ring-offset-2 motion-reduce:transition-none">
            <X className="h-4 w-4" aria-hidden="true" />
            <span className="sr-only">Close</span>
          </DialogClose>

          <div className="mx-auto mb-5 relative flex h-16 w-16 items-center justify-center">
            <span
              aria-hidden="true"
              className="sk-ring-pulse absolute inset-0 rounded-full border-2 border-green-500"
            />
            <div className="sk-check-pop flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-600">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                className="h-8 w-8"
              >
                <path
                  d="M5.5 12.5L10 17L18.5 7.5"
                  pathLength={1}
                  stroke="currentColor"
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="sk-check-draw"
                />
              </svg>
            </div>
          </div>

          <DialogTitle className="sk-fade-up sk-delay-1 text-2xl font-bold text-[#00418d]">
            {title}
          </DialogTitle>

          <DialogDescription className="sk-fade-up sk-delay-2 mt-2 text-base text-gray-700">
            {message}
          </DialogDescription>

          {details && details.length > 0 && (
            <div className="sk-fade-up sk-delay-3 mt-5 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-left">
              <dl className="divide-y divide-gray-100">
                {details.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between gap-4 py-2 text-sm"
                  >
                    <dt className="font-medium text-gray-500">{item.label}</dt>
                    <dd className="text-right font-semibold text-gray-900">
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          <div className="mt-6">
            <button
              ref={closeButtonRef}
              type="button"
              onClick={() => handleOpenChange(false)}
              className="h-11 rounded-lg bg-[#00418d] px-8 font-semibold text-white transition-[filter,transform] duration-150 hover:brightness-110 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00a8e8] focus-visible:ring-offset-2 motion-reduce:transition-none motion-reduce:active:scale-100"
            >
              {buttonText}
            </button>
          </div>
          <style>{`
        @keyframes skCheckPop {
          0% {
            transform: scale(0.6);
            opacity: 0;
          }
          70% {
            transform: scale(1.06);
            opacity: 1;
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }

        @keyframes skCheckDraw {
          0% {
            stroke-dashoffset: 1;
          }
          100% {
            stroke-dashoffset: 0;
          }
        }

        @keyframes skRingPulse {
          0% {
            transform: scale(1);
            opacity: 0.4;
          }
          100% {
            transform: scale(1.4);
            opacity: 0;
          }
        }

        @keyframes skFadeUp {
          0% {
            transform: translateY(12px);
            opacity: 0;
          }
          100% {
            transform: translateY(0);
            opacity: 1;
          }
        }

        .sk-check-pop {
          animation: skCheckPop 300ms cubic-bezier(0.34, 1.56, 0.64, 1) 150ms both;
        }

        .sk-check-draw {
          stroke-dasharray: 1;
          stroke-dashoffset: 1;
          animation: skCheckDraw 500ms ease-out 300ms both;
        }

        .sk-ring-pulse {
          animation: skRingPulse 600ms ease-out 780ms 1 both;
        }

        .sk-fade-up {
          animation: skFadeUp 320ms ease-out both;
        }

        .sk-delay-1 {
          animation-delay: 280ms;
        }

        .sk-delay-2 {
          animation-delay: 370ms;
        }

        .sk-delay-3 {
          animation-delay: 460ms;
        }

        @media (prefers-reduced-motion: reduce) {
          .sk-check-pop,
          .sk-ring-pulse,
          .sk-fade-up {
            animation: none !important;
            opacity: 1 !important;
            transform: none !important;
          }
          .sk-ring-pulse {
            opacity: 0 !important;
          }
          .sk-check-draw {
            animation: none !important;
            stroke-dashoffset: 0 !important;
          }
        }
      `}</style>
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  );
}
