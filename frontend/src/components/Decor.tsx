import type { CSSProperties } from 'react';

type CSSVars = CSSProperties & Record<`--${string}`, string | number>;
interface DecoProps {
  className?: string;
  style?: CSSVars;
  size?: number;
  animate?: 'bob' | 'spin' | 'none';
}

function cls(animate: DecoProps['animate'], className?: string) {
  return ['deco', animate === 'bob' ? 'deco--bob' : animate === 'spin' ? 'deco--spin' : '', className].filter(Boolean).join(' ');
}

export function HeartSticker({ className, style, size = 56, animate = 'bob' }: DecoProps) {
  return (
    <svg className={cls(animate, className)} style={style} width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <path d="M32 56C14 43 6 33 6 22 6 14 12 8 20 8c5 0 9 2.6 12 7 3-4.400 7-7 12-7 8 0 14 6 14 14 0 11-8 21-26 34Z" fill="#f891b7" stroke="#fff" strokeWidth="4" strokeLinejoin="round" />
      <path d="M17 20c0-3 2-5 5-5" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".8" />
    </svg>
  );
}

export function StarSticker({ className, style, size = 48, animate = 'spin' }: DecoProps) {
  return (
    <svg className={cls(animate, className)} style={style} width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <path d="m32 5 7.800 17.200 18.700 2-14 12.600 4 18.400L32 45.600 15.500 55.200l4-18.400-14-12.600 18.700-2L32 5Z" fill="#ffe27a" stroke="#fff" strokeWidth="4" strokeLinejoin="round" />
    </svg>
  );
}

export function SparkleSticker({ className, style, size = 40, animate = 'spin' }: DecoProps) {
  return (
    <svg className={cls(animate, className)} style={style} width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <path d="M32 4c2 14 8 22 28 28-20 6-26 14-28 28-2-14-8-22-28-28C24 26 30 18 32 4Z" fill="#a6d3ef" stroke="#fff" strokeWidth="4" strokeLinejoin="round" />
    </svg>
  );
}

export function BowSticker({ className, style, size = 80, animate = 'bob' }: DecoProps) {
  return (
    <svg className={cls(animate, className)} style={style} width={size} height={size * 0.75} viewBox="0 0 96 72" aria-hidden="true">
      <path d="M48 36 14 12c-6-4-10 0-10 6v36c0 6 4 10 10 6l34-24Z" fill="#f891b7" stroke="#fff" strokeWidth="4" strokeLinejoin="round" />
      <path d="M48 36 82 12c6-4 10 0 10 6v36c0 6-4 10-10 6L48 36Z" fill="#f891b7" stroke="#fff" strokeWidth="4" strokeLinejoin="round" />
      <path d="M20 26 36 36 20 46M76 26 60 36l16 10" fill="none" stroke="#e8639a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="38" y="26" width="20" height="20" rx="7" fill="#e8639a" stroke="#fff" strokeWidth="4" />
    </svg>
  );
}

export function ClipSticker({ className, style, size = 36, animate = 'none' }: DecoProps) {
  return (
    <svg className={cls(animate, className)} style={style} width={size} height={size * 2.4} viewBox="0 0 30 72" aria-hidden="true">
      <path d="M9 52V16a6 6 0 0 1 12 0v40a10 10 0 0 1-20 0V22" fill="none" stroke="#b9c4cc" strokeWidth="4" strokeLinecap="round" />
      <path d="M9 52V16a6 6 0 0 1 12 0v40a10 10 0 0 1-20 0V22" fill="none" stroke="#fff" strokeWidth="1.500" strokeLinecap="round" opacity=".7" />
    </svg>
  );
}

export function FlowerSticker({ className, style, size = 56, animate = 'spin' }: DecoProps) {
  return (
    <svg className={cls(animate, className)} style={style} width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      {[0, 72, 144, 216, 288].map((r) => (
        <ellipse key={r} cx="32" cy="17" rx="10" ry="13" fill="#ffb9d1" stroke="#fff" strokeWidth="3" transform={`rotate(${r} 32 32)`} />
      ))}
      <circle cx="32" cy="32" r="9" fill="#ffe27a" stroke="#fff" strokeWidth="3" />
    </svg>
  );
}

/** Garis bawah coretan tangan untuk judul. */
export function Scribble({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 200 14" preserveAspectRatio="none" aria-hidden="true">
      <path d="M3 9c20-7 38 4 58-2s38 3 58-1 38 4 77-3" fill="none" stroke="#f891b7" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

export function CameraDoodle({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="6" y="18" width="52" height="34" rx="7" />
      <path d="M22 18l4-7h12l4 7" />
      <circle cx="32" cy="35" r="9" />
      <circle cx="49" cy="26" r="1.500" />
    </svg>
  );
}
