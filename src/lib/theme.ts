import { useColorScheme } from 'react-native';

/** Same palette as the HOLY365 web — white paper, near-black ink, one blue accent */
const light = {
  paper: '#ffffff',
  sheet: '#f9fafb',
  surface: '#f2f4f6',
  ink: '#191f28',
  inkSoft: '#6b7684',
  indigo: '#0064ff',
  indigoSoft: '#e8f1ff',
  rule: '#eeeeee',
  seal: '#f04452',
  wrongBg: '#fdeaec',
  onIndigo: '#ffffff',
};

const dark: typeof light = {
  paper: '#101012',
  sheet: '#17171c',
  surface: '#202027',
  ink: '#f2f4f6',
  inkSoft: '#9ea6b0',
  indigo: '#3a86ff',
  indigoSoft: '#172a4d',
  rule: '#26262d',
  seal: '#ff6b78',
  wrongBg: '#3d1c22',
  onIndigo: '#ffffff',
};

export type Palette = typeof light;

export function usePalette(): Palette {
  return useColorScheme() === 'dark' ? dark : light;
}

export const radius = { sm: 10, md: 14, lg: 20 };
