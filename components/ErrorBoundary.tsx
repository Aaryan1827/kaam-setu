'use client';

import React from 'react';
import { AlertCircle } from 'lucide-react';
import { Card } from '@/components/ui/Card';

interface ErrorBoundaryProps {
  fallbackMessage?: string;
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error('[ErrorBoundary]', error.message);
  }

  render() {
    if (this.state.hasError) {
      return (
        <Card className="flex items-center gap-3 border-amber-200 bg-amber-50/70 p-5 text-sm text-amber-900">
          <AlertCircle className="h-5 w-5 shrink-0 text-amber-600" />
          <span>
            {this.props.fallbackMessage ||
              'Voice capture is unavailable right now. Please fill in your details below.'}
          </span>
        </Card>
      );
    }

    return this.props.children;
  }
}
