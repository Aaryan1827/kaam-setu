'use client';

import React from 'react';
import { QRCodeSVG } from 'qrcode.react';

interface QrCodeBoxProps {
  value: string;
  size?: number;
  bgColor?: string;
  fgColor?: string;
  level?: 'L' | 'M' | 'Q' | 'H';
}

export function QrCodeBox({
  value,
  size = 84,
  bgColor = '#FFFFFF',
  fgColor = '#0F172A',
  level = 'M',
}: QrCodeBoxProps) {
  return (
    <QRCodeSVG
      value={value}
      size={size}
      bgColor={bgColor}
      fgColor={fgColor}
      level={level}
    />
  );
}
