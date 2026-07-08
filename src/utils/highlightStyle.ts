// ============================================================================
// ハイライトのスタイル定義
//  主働筋=最も強く、補助筋=中、安定筋=薄く、非対象=半透明、選択=強調色。
// ============================================================================
export type HighlightState = 'primary' | 'secondary' | 'stabilizer' | 'context' | 'selected';

export const ROLE_COLORS = {
  primary: '#ff5a4d',
  secondary: '#ff9a44',
  stabilizer: '#ffd35a',
  warning: '#ff5a5a',
} as const;

export const CONTEXT_COLOR = '#8f544e';
export const SELECT_COLOR = '#ffcc33';

export interface MeshStyle {
  color: string;
  emissive: string;
  emissiveIntensity: number;
  opacity: number;
  transparent: boolean;
}

/**
 * 状態と関与強度(1〜5)、非対象筋の不透明度から材質パラメータを返す。
 */
export function styleFor(
  state: HighlightState,
  intensity: number,
  contextOpacity: number,
): MeshStyle {
  const k = Math.min(Math.max(intensity, 1), 5) / 5; // 0.2〜1.0
  switch (state) {
    case 'selected':
      return { color: '#ffe08a', emissive: SELECT_COLOR, emissiveIntensity: 0.85, opacity: 1, transparent: false };
    case 'primary':
      return { color: ROLE_COLORS.primary, emissive: '#ff2a17', emissiveIntensity: 0.35 + 0.35 * k, opacity: 1, transparent: false };
    case 'secondary':
      return { color: ROLE_COLORS.secondary, emissive: '#ff6a1f', emissiveIntensity: 0.22 + 0.2 * k, opacity: 1, transparent: false };
    case 'stabilizer':
      return { color: ROLE_COLORS.stabilizer, emissive: '#d99820', emissiveIntensity: 0.15 + 0.12 * k, opacity: 0.96, transparent: true };
    case 'context':
    default:
      return { color: CONTEXT_COLOR, emissive: '#000000', emissiveIntensity: 0, opacity: contextOpacity, transparent: true };
  }
}
