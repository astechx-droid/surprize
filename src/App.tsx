/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';

// Friday, January 1, 2027 at 7:00:00 AM local time
const TARGET_DATE = new Date(2027, 0, 1, 7, 0, 0, 0);
const PROGRESS_START = new Date(2026, 11, 31, 0, 0, 0, 0);

const PREDAWN_IMAGE = '/src/assets/images/predawn_horizon_sky_1798728107307.jpg';
const MORNING_IMAGE = '/src/assets/images/morning_sunrise_horizon_1798728107701.jpg';

interface TimeBreakdown {
  isOpen: boolean;
  hours: string;
  minutes: string;
  seconds: string;
  rawMs: number;
  progress: number;
  currentTime: string;
  currentDate: string;
  timeZoneLabel: string;
}

function padTwo(value: number): string {
  return String(Math.max(0, Math.floor(value))).padStart(2, '0');
}

function getTimeBreakdown(now: Date): TimeBreakdown {
  const isOpen = now.getTime() >= TARGET_DATE.getTime();

  const rawMs = Math.max(0, TARGET_DATE.getTime() - now.getTime());
  const totalSeconds = Math.ceil(rawMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const totalWindowMs = TARGET_DATE.getTime() - PROGRESS_START.getTime();
  const elapsedMs = now.getTime() - PROGRESS_START.getTime();
  const progress = isOpen
    ? 1
    : Math.min(1, Math.max(0, elapsedMs / totalWindowMs));

  const currentTime = now.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
  });

  const currentDate = now.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const tzParts = new Intl.DateTimeFormat(undefined, {
    timeZoneName: 'short',
  }).formatToParts(now);
  const timeZoneLabel =
    tzParts.find((part) => part.type === 'timeZoneName')?.value ?? 'Local time';

  return {
    isOpen,
    hours: padTwo(hours),
    minutes: padTwo(minutes),
    seconds: padTwo(seconds),
    rawMs,
    progress,
    currentTime,
    currentDate,
    timeZoneLabel,
  };
}

export default function App() {
  const [now, setNow] = useState<Date>(() => new Date());
  const [predawnFailed, setPredawnFailed] = useState(false);
  const [morningFailed, setMorningFailed] = useState(false);

  useEffect(() => {
    let timeoutId: number;

    const tick = () => {
      const current = new Date();
      setNow(current);
      const msUntilNextSecond = 1000 - current.getMilliseconds();
      timeoutId = window.setTimeout(tick, msUntilNextSecond + 10);
    };

    tick();

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, []);

  const state = useMemo(() => getTimeBreakdown(now), [now]);

  useEffect(() => {
    document.title = state.isOpen
      ? 'It is time · Open After 7 AM'
      : `${state.hours}:${state.minutes}:${state.seconds} · Wait until 7:00 AM`;
  }, [state.isOpen, state.hours, state.minutes, state.seconds]);

  return (
    <main
      className={`relative min-h-[100dvh] w-full overflow-hidden transition-colors duration-1000 ease-out ${
        state.isOpen ? 'bg-[#dde8ee] text-[#13202d]' : 'bg-[#0b1320] text-[#f6f4ef]'
      }`}
    >
      {/* Background photographic horizons with smooth cross-fade and resilient CSS fallbacks */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {/* Pre-dawn backdrop */}
        <div
          className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
            state.isOpen ? 'opacity-0' : 'opacity-100'
          }`}
          style={{
            background:
              'linear-gradient(180deg, #0a1220 0%, #152236 48%, #2a394b 72%, #7e6d61 92%, #19222f 100%)',
          }}
        >
          {!predawnFailed && (
            <img
              src={PREDAWN_IMAGE}
              alt=""
              referrerPolicy="no-referrer"
              onError={() => setPredawnFailed(true)}
              className="h-full w-full object-cover object-center scale-[1.01]"
            />
          )}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(8,14,26,0.58) 0%, rgba(10,17,30,0.38) 45%, rgba(9,15,26,0.68) 100%)',
            }}
          />
        </div>

        {/* Morning open backdrop */}
        <div
          className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
            state.isOpen ? 'opacity-100' : 'opacity-0'
          }`}
          style={{
            background:
              'linear-gradient(180deg, #cfe1ec 0%, #e7eef1 44%, #f7ece0 66%, #c6d7df 100%)',
          }}
        >
          {!morningFailed && (
            <img
              src={MORNING_IMAGE}
              alt=""
              referrerPolicy="no-referrer"
              onError={() => setMorningFailed(true)}
              className="h-full w-full object-cover object-center scale-[1.01]"
            />
          )}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(247,249,250,0.42) 0%, rgba(255,252,246,0.52) 50%, rgba(242,246,249,0.64) 100%)',
            }}
          />
        </div>
      </div>

      {/* Main full-viewport layout */}
      <div className="relative z-10 flex min-h-[100dvh] w-full flex-col justify-between px-6 py-8 sm:px-10 md:px-16 md:py-12">
        {/* Quiet top line: unboxed date & live local time */}
        <header
          className={`flex items-center justify-between gap-4 text-[13px] tracking-[0.01em] transition-colors duration-700 ${
            state.isOpen ? 'text-[#243748]/80' : 'text-[#e8e3d9]/80'
          }`}
        >
          <span className="whitespace-nowrap shrink-0">{state.currentDate}</span>
          <time
            dateTime={now.toISOString()}
            className="tabular-nums whitespace-nowrap shrink-0"
          >
            {state.currentTime}
          </time>
        </header>

        {/* Central focal anchor */}
        <section
          aria-live="polite"
          className="mx-auto flex w-full max-w-4xl flex-col items-center py-12 text-center"
        >
          {!state.isOpen ? (
            <>
              <p className="mb-5 text-[14px] font-medium tracking-[0.02em] text-[#e8be84]">
                Friday, January 1 · 7:00 AM
              </p>

              <h1
                className="font-display max-w-3xl font-light tracking-[-0.025em] text-[#fbf9f4]"
                style={{
                  fontSize: 'clamp(2.5rem, 6vw, 4.75rem)',
                  lineHeight: 1.05,
                  textWrap: 'balance',
                }}
              >
                Sorry, you can&apos;t open it now
              </h1>

              <p className="mt-5 max-w-md text-[15px] leading-[1.6] text-[#e4e0d8]/85 sm:text-[16px]">
                Wait till 7:00 AM on Friday, January 1.
              </p>

              {/* Countdown clock */}
              <div
                role="timer"
                aria-label={`${Number(state.hours)} hours, ${Number(state.minutes)} minutes, and ${Number(state.seconds)} seconds until 7:00 AM`}
                className="mt-12 grid grid-cols-[auto_auto_auto_auto_auto] items-start justify-center gap-x-3 sm:mt-14 sm:gap-x-6 md:gap-x-8"
              >
                <div className="flex min-w-[4.5rem] flex-col items-center sm:min-w-[6.5rem] md:min-w-[8.25rem]">
                  <span
                    className="font-display tabular-nums font-light tracking-[-0.03em] text-[#fbf9f4]"
                    style={{
                      fontSize: 'clamp(3rem, 11vw, 7rem)',
                      lineHeight: 0.95,
                    }}
                  >
                    {state.hours}
                  </span>
                  <span className="mt-3 text-[13px] text-[#ded9cf]/70 sm:text-[14px]">
                    Hours
                  </span>
                </div>

                <span
                  aria-hidden="true"
                  className="font-display font-light text-[#e8be84]/70 select-none"
                  style={{
                    fontSize: 'clamp(2.5rem, 9vw, 5.75rem)',
                    lineHeight: 0.95,
                  }}
                >
                  :
                </span>

                <div className="flex min-w-[4.5rem] flex-col items-center sm:min-w-[6.5rem] md:min-w-[8.25rem]">
                  <span
                    className="font-display tabular-nums font-light tracking-[-0.03em] text-[#fbf9f4]"
                    style={{
                      fontSize: 'clamp(3rem, 11vw, 7rem)',
                      lineHeight: 0.95,
                    }}
                  >
                    {state.minutes}
                  </span>
                  <span className="mt-3 text-[13px] text-[#ded9cf]/70 sm:text-[14px]">
                    Minutes
                  </span>
                </div>

                <span
                  aria-hidden="true"
                  className="font-display font-light text-[#e8be84]/70 select-none"
                  style={{
                    fontSize: 'clamp(2.5rem, 9vw, 5.75rem)',
                    lineHeight: 0.95,
                  }}
                >
                  :
                </span>

                <div className="flex min-w-[4.5rem] flex-col items-center sm:min-w-[6.5rem] md:min-w-[8.25rem]">
                  <span
                    className="font-display tabular-nums font-light tracking-[-0.03em] text-[#fbf9f4]"
                    style={{
                      fontSize: 'clamp(3rem, 11vw, 7rem)',
                      lineHeight: 0.95,
                    }}
                  >
                    {state.seconds}
                  </span>
                  <span className="mt-3 text-[13px] text-[#ded9cf]/70 sm:text-[14px]">
                    Seconds
                  </span>
                </div>
              </div>

              {/* Subtle dawn horizon progress hairline */}
              <div className="mt-12 w-full max-w-md sm:mt-14">
                <div
                  role="progressbar"
                  aria-label="Progress toward Friday, January 1 at 7:00 AM"
                  aria-valuenow={Math.round(state.progress * 100)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="relative h-px w-full overflow-hidden bg-[#f6f4ef]/20"
                >
                  <div
                    className="absolute inset-y-0 left-0 w-full origin-left bg-[#e8be84] transition-transform duration-1000 ease-out"
                    style={{ transform: `scaleX(${state.progress})` }}
                  />
                </div>
                <div className="mt-3 flex items-center justify-between text-[12px] tabular-nums text-[#ded9cf]/65">
                  <span>Dec 31</span>
                  <span>Jan 1, 7:00 AM</span>
                </div>
              </div>
            </>
          ) : (
            <>
              <p className="mb-5 text-[14px] font-medium tracking-[0.02em] text-[#7c5321]">
                Friday, January 1 · 7:00 AM
              </p>

              <h1
                className="font-display max-w-3xl font-light tracking-[-0.025em] text-[#111e2b]"
                style={{
                  fontSize: 'clamp(2.5rem, 6vw, 4.75rem)',
                  lineHeight: 1.05,
                  textWrap: 'balance',
                }}
              >
                You can open it now
              </h1>

              <p className="mt-5 max-w-md text-[15px] leading-[1.6] text-[#243748]/85 sm:text-[16px]">
                Good morning. It is finally 7:00 AM — go ahead and open your surprise.
              </p>
            </>
          )}
        </section>

        {/* Quiet unboxed footer metadata */}
        <footer
          className={`flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-center text-[13px] transition-colors duration-700 ${
            state.isOpen ? 'text-[#243748]/70' : 'text-[#ded9cf]/70'
          }`}
        >
          <span>Local time ({state.timeZoneLabel})</span>
        </footer>
      </div>
    </main>
  );
}
