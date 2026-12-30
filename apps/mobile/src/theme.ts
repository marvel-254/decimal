import { Platform } from 'react-native';

export const colors = {
  canvas: '#F4F1FA',
  paper: '#FFFFFF',
  surface: '#EFEBF5',
  ink: '#332F3A',
  charcoal: '#332F3A',
  muted: '#635F69',
  line: '#E7E1F1',
  primary: '#7C3AED',
  primarySoft: '#EDE9FE',
  accent: '#DB2777',
  sky: '#0EA5E9',
  pastelGreen: '#D1FAE5',
  pastelGreenText: '#047857',
  pastelBlue: '#E0F2FE',
  pastelBlueText: '#0369A1',
  pastelRed: '#FFE4E6',
  pastelRedText: '#BE123C',
  pastelYellow: '#FEF3C7',
  pastelYellowText: '#B45309',
};

export const serifFont = Platform.select({
  ios: 'Nunito',
  android: 'sans-serif',
  default: 'Nunito',
});

export const bodyFont = Platform.select({
  ios: 'DM Sans',
  android: 'sans-serif',
  default: 'DM Sans',
});

export const clayShadow = Platform.select({
  ios: {
    shadowColor: '#A096B4',
    shadowOpacity: 0.28,
    shadowRadius: 16,
    shadowOffset: { width: 12, height: 12 },
  },
  android: { elevation: 8 },
  default: {},
});

export const pressedShadow = Platform.select({
  ios: {
    shadowColor: '#D9D4E3',
    shadowOpacity: 0.5,
    shadowRadius: 6,
    shadowOffset: { width: 2, height: 2 },
  },
  android: { elevation: 0 },
  default: {},
});
