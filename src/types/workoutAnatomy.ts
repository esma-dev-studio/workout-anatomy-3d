export type BodyCategory = "chest" | "back" | "shoulder" | "arm" | "core" | "leg";

export type MuscleRole = "primary" | "secondary" | "stabilizer" | "warning";

export type Muscle = {
  id: string;
  nameJa: string;
  nameEn: string;
  category: BodyCategory;
  side: "left" | "right" | "center" | "both";
  meshNames: string[];
  description: string;
  function: string;
  relatedExercises: string[];
};

export type ExerciseMuscleMap = {
  muscleId: string;
  role: MuscleRole;
  intensity: number;
};

export type MovementPattern = "push" | "pull" | "squat" | "hinge" | "carry" | "core";

export type HomeEquipment = "bodyweight" | "dumbbell" | "band" | "chair" | "towel" | "mat" | "ab_wheel";

export type ExerciseDifficulty = "beginner" | "intermediate" | "advanced";

export type Exercise = {
  id: string;
  nameJa: string;
  nameEn: string;
  category: BodyCategory;
  movementPattern: MovementPattern;
  targetMuscles: ExerciseMuscleMap[];
  description: string;
  formTips: string[];
  commonMistakes: string[];
  beginnerTips: string[];
  homeFriendly?: boolean;
  equipment?: HomeEquipment[];
  difficulty?: ExerciseDifficulty;
};

export type HomeWorkoutItem = {
  exerciseId: string;
  prescription: string;
};

export type HomeWorkout = {
  id: string;
  nameJa: string;
  focus: string;
  durationMinutes: number;
  level: ExerciseDifficulty;
  description: string;
  rounds: string;
  items: HomeWorkoutItem[];
};

export type DisplayMode = "primaryOnly" | "primaryAndSecondary" | "includeWarnings";

export type LabelMode = "none" | "major" | "all";

export type CameraView = "front" | "back" | "left" | "right" | "oblique";

export type ModelStatus = "idle" | "loading" | "ready" | "missing" | "error";