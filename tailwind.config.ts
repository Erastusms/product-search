import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-dm-sans)', 'system-ui', 'sans-serif'],
        display: ['var(--font-plus-jakarta)', 'system-ui', 'sans-serif'],
      },
      colors: {
        google: {
          blue: '#4285f4',
          red: '#ea4335',
          yellow: '#fbbc05',
          green: '#34a853',
          'link-blue': '#1a0dab',
          'link-purple': '#681da8',
          text: '#202124',
          'text-secondary': '#70757a',
          border: '#dfe1e5',
          'border-focus': '#4285f4',
          'bg-hover': '#f8f9fa',
        },
      },
      boxShadow: {
        'search': '0 1px 6px rgba(32,33,36,.28)',
        'search-hover': '0 1px 6px rgba(32,33,36,.40)',
        'search-focus': '0 1px 6px rgba(66,133,244,.50)',
      },
    },
  },
  plugins: [],
};

export default config;
