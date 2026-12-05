"use client";

import { useEffect, useRef, useState } from "react";
import { Info, Calendar, Clock, Loader2 } from "lucide-react";
import ThankYouDialog, { ThankYouDetail } from "@/components/thank-you-dialog";

const COMPANY_LABELS: Record<string, string> = {
  microsoft: "Microsoft",
  google: "Google",
  amazon: "Amazon",
  facebook1: "Facebook",
  facebook2: "Facebook",
};

interface ScheduleErrors {
  date?: string;
  time?: string;
}

export default function ScheduleAssessment() {
  const [selectedCompany, setSelectedCompany] = useState<string>("microsoft");
  const [month, setMonth] = useState("");
  const [day, setDay] = useState("");
  const [year, setYear] = useState("");
  const [hour, setHour] = useState("");
  const [minute, setMinute] = useState("");
  const [period, setPeriod] = useState("");
  const [errors, setErrors] = useState<ScheduleErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [submittedDetails, setSubmittedDetails] = useState<ThankYouDetail[]>(
    []
  );

  const submitButtonRef = useRef<HTMLButtonElement>(null);
  const submitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (submitTimerRef.current) {
        clearTimeout(submitTimerRef.current);
      }
    };
  }, []);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    const mm = month.trim();
    const dd = day.trim();
    const yyyy = year.trim();
    const hh = hour.trim();
    const min = minute.trim();
    const ampm = period.trim().toUpperCase();

    const nextErrors: ScheduleErrors = {};

    if (!mm || !dd || !yyyy) {
      nextErrors.date = "Please select a date";
    } else {
      const mNum = Number(mm);
      const dNum = Number(dd);
      if (
        !/^\d{1,2}$/.test(mm) ||
        !/^\d{1,2}$/.test(dd) ||
        !/^\d{4}$/.test(yyyy) ||
        mNum < 1 ||
        mNum > 12 ||
        dNum < 1 ||
        dNum > 31
      ) {
        nextErrors.date = "Please enter a valid date (MM / DD / YYYY)";
      }
    }

    if (!hh || !min || !ampm) {
      nextErrors.time = "Please select a time";
    } else {
      const hNum = Number(hh);
      const minNum = Number(min);
      if (
        !/^\d{1,2}$/.test(hh) ||
        !/^\d{1,2}$/.test(min) ||
        hNum < 1 ||
        hNum > 12 ||
        minNum < 0 ||
        minNum > 59 ||
        (ampm !== "AM" && ampm !== "PM")
      ) {
        nextErrors.time = "Please enter a valid time (HH / MM / AM or PM)";
      }
    }

    if (nextErrors.date || nextErrors.time) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    const companyLabel =
      COMPANY_LABELS[selectedCompany] ??
      selectedCompany.charAt(0).toUpperCase() + selectedCompany.slice(1);
    const formattedDate = `${mm.padStart(2, "0")}/${dd.padStart(2, "0")}/${yyyy}`;
    const formattedTime = `${hh.padStart(2, "0")}:${min.padStart(2, "0")} ${ampm}`;

    submitTimerRef.current = setTimeout(() => {
      setIsSubmitting(false);
      setSubmittedDetails([
        { label: "Company", value: companyLabel },
        { label: "Date", value: formattedDate },
        { label: "Time", value: formattedTime },
      ]);
      setIsDialogOpen(true);
    }, 800);
  };

  const handleDialogClose = () => {
    setMonth("");
    setDay("");
    setYear("");
    setHour("");
    setMinute("");
    setPeriod("");
    setErrors({});
  };

  return (
    <div className="text-white">
      <h1 className="text-2xl sm:text-3xl font-semibold text-center mb-2">
        Schedule Assessment
      </h1>
      <p className="text-center text-gray-200 mb-6">
        Register for your preferred skill assessment slot
      </p>

      <form onSubmit={handleSubmit} noValidate className="space-y-8">
        {/* Message */}
        <p className="text-center text-lg">
          Great!! multiple employers have authorised you to take a skin
          assessment with SkillKwizz . Choose one. You can revisit this page to
          schedule for others
        </p>

        {/* Company Selection */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            type="button"
            className={`flex items-center justify-center gap-2 bg-[#333333] rounded px-4 py-3 text-white hover:bg-[#444444] ${
              selectedCompany === "microsoft" ? "border-2 border-green-500" : ""
            }`}
            onClick={() => setSelectedCompany("microsoft")}
          >
            <span
              className={`w-4 h-4 rounded-full ${
                selectedCompany === "microsoft" ? "bg-green-500" : "bg-gray-500"
              }`}
            ></span>
            Microsoft
          </button>
          <button
            type="button"
            className={`flex items-center justify-center gap-2 bg-[#333333] rounded px-4 py-3 text-white hover:bg-[#444444] ${
              selectedCompany === "google" ? "border-2 border-green-500" : ""
            }`}
            onClick={() => setSelectedCompany("google")}
          >
            <span
              className={`w-4 h-4 rounded-full ${
                selectedCompany === "google" ? "bg-green-500" : "bg-gray-500"
              }`}
            ></span>
            Google
          </button>
          <button
            type="button"
            className={`flex items-center justify-center gap-2 bg-[#333333] rounded px-4 py-3 text-white hover:bg-[#444444] ${
              selectedCompany === "amazon" ? "border-2 border-green-500" : ""
            }`}
            onClick={() => setSelectedCompany("amazon")}
          >
            <span
              className={`w-4 h-4 rounded-full ${
                selectedCompany === "amazon" ? "bg-green-500" : "bg-gray-500"
              }`}
            ></span>
            Amazon
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            type="button"
            className={`flex items-center justify-center gap-2 bg-[#333333] rounded px-4 py-3 text-white hover:bg-[#444444] ${
              selectedCompany === "facebook1" ? "border-2 border-green-500" : ""
            }`}
            onClick={() => setSelectedCompany("facebook1")}
          >
            <span
              className={`w-4 h-4 rounded-full ${
                selectedCompany === "facebook1" ? "bg-green-500" : "bg-gray-500"
              }`}
            ></span>
            Facebook
          </button>
          <button
            type="button"
            className={`flex items-center justify-center gap-2 bg-[#333333] rounded px-4 py-3 text-white hover:bg-[#444444] ${
              selectedCompany === "facebook2" ? "border-2 border-green-500" : ""
            }`}
            onClick={() => setSelectedCompany("facebook2")}
          >
            <span
              className={`w-4 h-4 rounded-full ${
                selectedCompany === "facebook2" ? "bg-green-500" : "bg-gray-500"
              }`}
            ></span>
            Facebook
          </button>
        </div>

        {/* Info Box */}
        <div className="bg-[#2d5184]/80 rounded-lg p-4 flex items-start gap-3">
          <Info className="w-6 h-6 text-white mt-1" />
          <p>
            Microsoft has authorized you to take an assessment for C#, SQL
            Server, Web2.0, and React.
          </p>
        </div>

        {/* Form Fields */}
        <div className="space-y-4">
          <div>
            <label className="block mb-2">Select Country</label>
            <div className="relative">
              <select className="w-full bg-[#333333] rounded px-4 py-3 text-white appearance-none focus:outline-none">
                <option>India</option>
                <option>United States</option>
                <option>United Kingdom</option>
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                <svg
                  className="w-5 h-5 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M19 9l-7 7-7-7"
                  ></path>
                </svg>
              </div>
            </div>
          </div>

          <div>
            <label className="block mb-2">Select Zip Code</label>
            <div className="relative">
              <select className="w-full bg-[#333333] rounded px-4 py-3 text-white appearance-none focus:outline-none">
                <option>Enter your area's Zip code</option>
                <option>110001</option>
                <option>110002</option>
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                <svg
                  className="w-5 h-5 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M19 9l-7 7-7-7"
                  ></path>
                </svg>
              </div>
            </div>
          </div>

          <div>
            <label className="block mb-2">Select Testing Centre</label>
            <div className="relative">
              <select className="w-full bg-[#333333] rounded px-4 py-3 text-white appearance-none focus:outline-none">
                <option>Enter your Centre</option>
                <option>Centre 1</option>
                <option>Centre 2</option>
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                <svg
                  className="w-5 h-5 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M19 9l-7 7-7-7"
                  ></path>
                </svg>
              </div>
            </div>
          </div>

          <div>
            <label className="block mb-2">Select Testing Centre</label>
            <div className="relative">
              <select className="w-full bg-[#333333] rounded px-4 py-3 text-white appearance-none focus:outline-none">
                <option>Enter your Centre</option>
                <option>Centre 1</option>
                <option>Centre 2</option>
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                <svg
                  className="w-5 h-5 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M19 9l-7 7-7-7"
                  ></path>
                </svg>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="schedule-month" className="block mb-2">
                Select a Date
              </label>
              <div
                className={`flex items-center bg-[#333333] rounded px-4 py-3 text-white ${
                  errors.date ? "ring-1 ring-[#ffb4b4]" : ""
                }`}
              >
                <input
                  id="schedule-month"
                  type="text"
                  inputMode="numeric"
                  maxLength={2}
                  placeholder="MM"
                  aria-label="Month"
                  aria-invalid={Boolean(errors.date)}
                  value={month}
                  onChange={(e) => {
                    setMonth(e.target.value);
                    if (errors.date) {
                      setErrors((prev) => ({ ...prev, date: undefined }));
                    }
                  }}
                  className="w-10 sm:w-12 bg-transparent focus:outline-none text-center"
                />
                <span className="mx-1">|</span>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={2}
                  placeholder="DD"
                  aria-label="Day"
                  aria-invalid={Boolean(errors.date)}
                  value={day}
                  onChange={(e) => {
                    setDay(e.target.value);
                    if (errors.date) {
                      setErrors((prev) => ({ ...prev, date: undefined }));
                    }
                  }}
                  className="w-10 sm:w-12 bg-transparent focus:outline-none text-center"
                />
                <span className="mx-1">|</span>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  placeholder="YYYY"
                  aria-label="Year"
                  aria-invalid={Boolean(errors.date)}
                  value={year}
                  onChange={(e) => {
                    setYear(e.target.value);
                    if (errors.date) {
                      setErrors((prev) => ({ ...prev, date: undefined }));
                    }
                  }}
                  className="w-14 sm:w-16 bg-transparent focus:outline-none text-center"
                />
                <Calendar className="ml-auto w-5 h-5 shrink-0" />
              </div>
              {errors.date && (
                <p role="alert" className="mt-1.5 text-sm text-[#ffb4b4]">
                  {errors.date}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="schedule-hour" className="block mb-2">
                Select Time
              </label>
              <div
                className={`flex items-center bg-[#333333] rounded px-4 py-3 text-white ${
                  errors.time ? "ring-1 ring-[#ffb4b4]" : ""
                }`}
              >
                <input
                  id="schedule-hour"
                  type="text"
                  inputMode="numeric"
                  maxLength={2}
                  placeholder="03"
                  aria-label="Hour"
                  aria-invalid={Boolean(errors.time)}
                  value={hour}
                  onChange={(e) => {
                    setHour(e.target.value);
                    if (errors.time) {
                      setErrors((prev) => ({ ...prev, time: undefined }));
                    }
                  }}
                  className="w-10 sm:w-12 bg-transparent focus:outline-none text-center"
                />
                <span className="mx-1">|</span>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={2}
                  placeholder="35"
                  aria-label="Minute"
                  aria-invalid={Boolean(errors.time)}
                  value={minute}
                  onChange={(e) => {
                    setMinute(e.target.value);
                    if (errors.time) {
                      setErrors((prev) => ({ ...prev, time: undefined }));
                    }
                  }}
                  className="w-10 sm:w-12 bg-transparent focus:outline-none text-center"
                />
                <span className="mx-1">|</span>
                <input
                  type="text"
                  maxLength={2}
                  placeholder="AM"
                  aria-label="AM or PM"
                  aria-invalid={Boolean(errors.time)}
                  value={period}
                  onChange={(e) => {
                    setPeriod(e.target.value);
                    if (errors.time) {
                      setErrors((prev) => ({ ...prev, time: undefined }));
                    }
                  }}
                  className="w-10 sm:w-12 bg-transparent focus:outline-none text-center uppercase"
                />
                <Clock className="ml-auto w-5 h-5 shrink-0" />
              </div>
              {errors.time && (
                <p role="alert" className="mt-1.5 text-sm text-[#ffb4b4]">
                  {errors.time}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-center mt-8">
          <button
            ref={submitButtonRef}
            type="submit"
            disabled={isSubmitting}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 sm:px-20 py-2.5 rounded bg-gradient-to-r from-[#4ECDC4] to-[#2d8a84] text-white hover:opacity-90 disabled:opacity-70 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            {isSubmitting ? (
              <>
                <Loader2
                  className="h-4 w-4 animate-spin motion-reduce:animate-none"
                  aria-hidden="true"
                />
                <span>Submitting...</span>
              </>
            ) : (
              "Submit"
            )}
          </button>
        </div>
      </form>

      <ThankYouDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        title="Thank you!"
        message="Your assessment has been scheduled. We'll send a confirmation shortly."
        details={submittedDetails}
        buttonText="Close"
        onClose={handleDialogClose}
        returnFocusRef={submitButtonRef}
      />
    </div>
  );
}
