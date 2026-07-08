# Workout Anatomy 3D

筋トレ種目を選ぶと、使われる筋肉が**実写3D人体（筋肉）モデル**上でハイライトされる学習用Webアプリ。
「この種目ではどの筋肉を使うのか」を直感的に理解することを目的にしています。
※ 教育・フィットネス学習用途であり、医療診断用ではありません。

## 主な機能

- 種目（ベンチプレス／スクワット／デッドリフト／懸垂／ショルダープレス／ローイング／アームカール／プランク）を選ぶと、主働筋・補助筋・安定筋・注意部位を色分けハイライト
- 非対象筋は半透明化（透明度スライダーで調整）
- 筋肉をクリックすると詳細（英名・位置・役割・関連種目）を表示
- 表示モード（主働筋のみ／＋補助筋／注意部位も）、ラベル表示（なし／主要のみ／全表示）
- 視点プリセット（正面／背面／左右側面／斜め）、選択筋へフォーカス、単独表示
- **人体モデルはプリミティブ形状ではなく、部位分割された実写GLBを読み込み**
- モデル未配置時は明確なエラーメッセージを表示

## セットアップ

```bash
npm install
npm run dev   # http://127.0.0.1:5181
```

その他: `npm run build`（型チェック+本番ビルド） / `npm run typecheck`

## 3Dモデルの扱い

- `public/models/anatomy/muscles.glb` を読み込みます（[src/scenes/MuscleModel.tsx](src/scenes/MuscleModel.tsx)）。
  右半身のモデルを実行時にXミラーして全身化し、バウンディングボックスで整列します。
- GLB内のメッシュ名と `Muscle.meshNames`（[src/data/muscles.ts](src/data/muscles.ts)）を
  [src/utils/meshMapping.ts](src/utils/meshMapping.ts) で対応づけ、種目選択時に対象メッシュをハイライトします。
- 対応の無いメッシュは半透明の「文脈」として表示。三角筋は前部/中部/後部の3パーツに分割しています。
- モデルが無い場合は「人体3Dモデルが未配置です。…muscles.glb を配置してください。」と表示します。

### 現行モデルの制約

利用している筋肉モデル（BodyParts3D由来の四肢＋肩帯）には、**腹直筋・腹横筋・外腹斜筋・脊柱起立筋**が
含まれません。これらはデータ上は種目に紐づけていますが、3Dハイライトは行わず「模型未対応」と明示します
（体幹の筋を含むモデルへ差し替えれば対応可能）。

筋肉モデルは BodyParts3D（© ライフサイエンス統合データベースセンター DBCLS）/ Open3DModel（LUMC）由来・
Creative Commons 表示-継承（CC BY-SA）です。

## ディレクトリ構成

```
src/
  components/  UI（Sidebar, ExerciseList, ExerciseDetailPanel, MuscleDetailPanel, ...）
  scenes/      3D（AnatomyScene, ModelLoader, MuscleModel, MuscleHighlighter, CameraController）
  data/        exercises.ts, muscles.ts, muscleMap.ts
  store/       workoutAnatomyStore.ts（Zustand）
  types/       workoutAnatomy.ts
  utils/       meshMapping / highlightStyle / cameraFocus / labelPlacement
```

## 種目・筋肉の追加

- 種目: [src/data/exercises.ts](src/data/exercises.ts) に `Exercise` を追加。
- 筋肉: [src/data/muscles.ts](src/data/muscles.ts) に `Muscle` を追加し、`meshNames` にGLBのメッシュ名キーワードを指定。
