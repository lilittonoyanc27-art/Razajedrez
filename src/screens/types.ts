import type { ScreenId } from '../App';
export type ScreenProps = { onBack: () => void; go: (s: ScreenId) => void };
