// ============================================================================
// モデル読み込みラッパー
//  - Suspense: 読み込み中インジケータ
//  - ErrorBoundary: GLB未配置/読み込み失敗時に明確なエラーを表示
// ============================================================================
import { Component, Suspense, type ReactNode } from 'react';
import { Html } from '@react-three/drei';
import { MuscleModel } from './MuscleModel';
import { MUSCLES_URL } from '../data/muscleMap';

function CenterMessage({ children, tone }: { children: ReactNode; tone: 'info' | 'error' }) {
  return (
    <Html center>
      <div className={`model-message model-message--${tone}`}>{children}</div>
    </Html>
  );
}

class ModelErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(err: unknown) {
    // eslint-disable-next-line no-console
    console.error('[ModelLoader] 3Dモデルの読み込みに失敗しました:', err);
  }
  render() {
    if (this.state.hasError) {
      return (
        <CenterMessage tone="error">
          <strong>人体3Dモデルが未配置です。</strong>
          <br />
          <code>{MUSCLES_URL}</code> を配置してください。
          <br />
          （<code>public/models/anatomy/muscles.glb</code>）
        </CenterMessage>
      );
    }
    return this.props.children;
  }
}

export function ModelLoader() {
  return (
    <ModelErrorBoundary>
      <Suspense fallback={<CenterMessage tone="info">3D筋肉モデルを読み込み中…</CenterMessage>}>
        <MuscleModel />
      </Suspense>
    </ModelErrorBoundary>
  );
}
