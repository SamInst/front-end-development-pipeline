/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    // A restrained, modern radius scale — soft enough to read as tokens on a
    // belt, never pill-shaped chrome. (Was flat 4px everywhere.)
    borderRadius: {
      none: '0px',
      sm: '3px',
      DEFAULT: '6px',
      md: '8px',
      lg: '10px',
      full: '9999px',
    },
    extend: {
      colors: {
        ink: 'var(--ink)',
        steel: 'var(--steel)',
        muted: 'var(--muted)',
        hairline: 'var(--hairline)',
        track: 'var(--track)',
        surface: 'var(--surface)',
        panel: 'var(--panel)',
        accent: 'var(--accent)',
        'accent-strong': 'var(--accent-strong)',
        warn: 'var(--warn)',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['"Public Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      // Explicit scale: 11 / 12 / 13 / 15 / 18 / 24 / 32.
      fontSize: {
        11: ['11px', { lineHeight: '16px' }],
        12: ['12px', { lineHeight: '16px' }],
        13: ['13px', { lineHeight: '18px' }],
        15: ['15px', { lineHeight: '22px' }],
        18: ['18px', { lineHeight: '26px' }],
        24: ['24px', { lineHeight: '30px', letterSpacing: '-0.02em' }],
        32: ['32px', { lineHeight: '38px', letterSpacing: '-0.02em' }],
      },
      boxShadow: {
        // Layered elevation. Cards and toolbars sit a hair above the surface;
        // the drawer and drag overlay lift clear of it.
        card: 'var(--shadow-card)',
        raised: 'var(--shadow-raised)',
        drawer: '-8px 0 32px rgba(19, 22, 25, 0.14)',
        lift: '0 10px 24px rgba(19, 22, 25, 0.18)',
      },
      transitionTimingFunction: {
        belt: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};
