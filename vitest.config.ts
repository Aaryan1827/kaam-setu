import path from 'path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.{ts,tsx}'],
    setupFiles: ['./vitest.setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'json-summary'],
      include: [
        'lib/**/*.{ts,tsx}',
        'data/i18n.ts',
        'app/api/parse-profile/route.ts',
        'components/WorkerCard.tsx',
        'components/KaamScoreBadge.tsx',
        'components/RoleGate.tsx',
        'components/CompareBar.tsx',
        'components/BeforeAfterSlider.tsx',
        'components/AppShell.tsx',
      ],
      thresholds: {
        lines: 70,
        statements: 70,
        functions: 70,
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
});
