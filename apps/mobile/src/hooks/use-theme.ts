import { Colors } from '@/constants/theme';

// The app is dark-only for now; this hook is the seam for a light theme later.
export function useTheme() {
  return Colors;
}
