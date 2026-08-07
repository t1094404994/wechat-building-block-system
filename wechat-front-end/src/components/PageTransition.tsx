import React, { useEffect, useState } from 'react';
import { View } from '@tarojs/components';
import { consumePageTransition, type PageTransitionPayload } from '../engine/navigation';
import './PageTransition.less';

interface PageTransitionProps {
  children: React.ReactNode;
}

export function PageTransition({
  children,
}: {
  children: React.ReactNode;
  fallbackType?: TabTransitionType;
  fallbackDuration?: number;
}) {
  const [payload] = useState<PageTransitionPayload | null>(() => consumePageTransition());
  const [phase, setPhase] = useState<'enter' | 'idle'>(payload && payload.type !== 'none' ? 'enter' : 'idle');

  useEffect(() => {
    if (!payload || payload.type === 'none' || phase !== 'enter') return;
    const t = window.setTimeout(() => setPhase('idle'), payload.duration);
    return () => window.clearTimeout(t);
  }, [payload, phase]);

  if (!payload || payload.type === 'none') {
    return <View className="page-transition">{children}</View>;
  }

  const dirClass =
    payload.type === 'slide'
      ? payload.direction === 'right'
        ? 'page-transition--from-left'
        : 'page-transition--from-right'
      : '';

  const className = [
    'page-transition',
    phase === 'enter' ? `page-transition--${payload.type}` : '',
    phase === 'enter' ? dirClass : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <View
      className={className}
      style={
        phase === 'enter'
          ? ({ ['--page-transition-ms' as string]: `${payload.duration}ms` } as React.CSSProperties)
          : undefined
      }
    >
      {children}
    </View>
  );
}
