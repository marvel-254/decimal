import { Platform } from 'react-native';

export const colors = {
  canvas: '#F7F6F3',
  paper: '#FFFFFF',
  ink: '#111111',
  charcoal: '#2F3437',
  muted: '#787774',
  line: '#EAEAEA',
  pastelGreen: '#EDF3EC',
  pastelGreenText: '#346538',
  pastelRed: '#FDEBEC',
  pastelRedText: '#9F2F2D',
};

export const serifFont = Platform.select({
  ios: 'Georgia',
  android: 'serif',
  default: 'Georgia',
});
