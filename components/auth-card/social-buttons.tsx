"use client";

import { useEffect, useState } from "react";

interface SocialButtonsProps {
  disabled?: boolean;
}

export default function SocialButtons({ disabled = false }: SocialButtonsProps) {
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 2500);
    return () => clearTimeout(timer);
  }, [notice]);

  const handleSocialClick = (provider: string) => {
    setNotice(`${provider} sign-in coming soon`);
  };

  return (
    <div className="text-center">
      <p className="text-center text-sm text-white/80 my-4">
        — Or Continue with —
      </p>
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => handleSocialClick("Google")}
          disabled={disabled}
          aria-label="Continue with Google"
          className="h-12 rounded-lg bg-white text-gray-900 font-medium flex items-center justify-center gap-2 shadow-sm transition-colors [@media(hover:hover)]:hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f6c648] disabled:opacity-60"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 23 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M22.9853 12.2247C22.9853 11.2414 22.9071 10.5239 22.7378 9.77979H11.7266V14.2178H18.1899C18.0596 15.3207 17.356 16.9816 15.7922 18.0977L15.7703 18.2463L19.2518 20.9965L19.493 21.021C21.7083 18.9349 22.9853 15.8654 22.9853 12.2247Z"
              fill="#4285F4"
            />
            <path
              d="M11.7269 23.9173C14.8934 23.9173 17.5517 22.8543 19.4934 21.0206L15.7926 18.0973C14.8023 18.8016 13.4731 19.2932 11.7269 19.2932C8.62559 19.2932 5.99335 17.2071 5.05503 14.3237L4.91749 14.3356L1.29734 17.1925L1.25 17.3267C3.17857 21.2332 7.14 23.9173 11.7269 23.9173Z"
              fill="#34A853"
            />
            <path
              d="M5.05597 14.3238C4.80839 13.5797 4.6651 12.7824 4.6651 11.9586C4.6651 11.1347 4.80839 10.3375 5.04295 9.59342L5.03639 9.43494L1.37087 6.53223L1.25095 6.59039C0.45609 8.21149 0 10.0319 0 11.9586C0 13.8853 0.45609 15.7056 1.25095 17.3267L5.05597 14.3238Z"
              fill="#FBBC05"
            />
            <path
              d="M11.7269 4.62403C13.9291 4.62403 15.4147 5.59402 16.2617 6.40461L19.5716 3.10928C17.5388 1.1826 14.8934 0 11.7269 0C7.14 0 3.17857 2.68406 1.25 6.59056L5.042 9.59359C5.99335 6.7102 8.62559 4.62403 11.7269 4.62403Z"
              fill="#EB4335"
            />
          </svg>
          <span>Google</span>
        </button>

        <button
          type="button"
          onClick={() => handleSocialClick("Apple")}
          disabled={disabled}
          aria-label="Continue with Apple"
          className="h-12 rounded-lg bg-white text-gray-900 font-medium flex items-center justify-center gap-2 shadow-sm transition-colors [@media(hover:hover)]:hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f6c648] disabled:opacity-60"
        >
          <svg
            width="16"
            height="20"
            viewBox="0 0 19 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M9.6734 7.2221C8.7974 7.2221 7.44138 6.2261 6.01338 6.2621C4.12938 6.2861 2.40138 7.35409 1.42938 9.04609C-0.526622 12.4421 0.925378 17.4581 2.83338 20.2181C3.76938 21.5621 4.87338 23.0741 6.33738 23.0261C7.74138 22.9661 8.2694 22.1141 9.9734 22.1141C11.6654 22.1141 12.1454 23.0261 13.6334 22.9901C15.1454 22.9661 16.1054 21.6221 17.0294 20.2661C18.0974 18.7061 18.5414 17.1941 18.5654 17.1101C18.5294 17.0981 15.6254 15.9821 15.5894 12.6221C15.5654 9.81409 17.8814 8.4701 17.9894 8.4101C16.6694 6.4781 14.6414 6.2621 13.9334 6.2141C12.0854 6.0701 10.5374 7.2221 9.6734 7.2221ZM12.7934 4.3901C13.5734 3.4541 14.0894 2.1461 13.9454 0.850098C12.8294 0.898098 11.4854 1.5941 10.6814 2.5301C9.9614 3.3581 9.3374 4.6901 9.5054 5.9621C10.7414 6.0581 12.0134 5.3261 12.7934 4.3901Z"
              fill="#000000"
            />
          </svg>
          <span>Apple</span>
        </button>
      </div>

      {notice && (
        <p
          aria-live="polite"
          className="mt-2 text-xs text-[#f6c648] font-medium"
        >
          {notice}
        </p>
      )}
    </div>
  );
}
