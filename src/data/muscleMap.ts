import { exercises } from "./exercises";
import { muscles } from "./muscles";
import type { DisplayMode, Exercise, ExerciseMuscleMap, Muscle, MuscleRole } from "../types/workoutAnatomy";

export const musclesById = new Map<string, Muscle>(muscles.map((muscle) => [muscle.id, muscle]));

export const exercisesById = new Map<string, Exercise>(exercises.map((exercise) => [exercise.id, exercise]));

export function getExerciseById(exerciseId: string): Exercise {
  return exercisesById.get(exerciseId) ?? exercises[0];
}

export function getMuscleById(muscleId: string | null): Muscle | null {
  if (!muscleId) {
    return null;
  }

  return musclesById.get(muscleId) ?? null;
}

export function isRoleVisible(role: MuscleRole, displayMode: DisplayMode): boolean {
  if (displayMode === "primaryOnly") {
    return role === "primary";
  }

  if (displayMode === "primaryAndSecondary") {
    return role === "primary" || role === "secondary" || role === "stabilizer";
  }

  return true;
}

export function getVisibleTargets(exercise: Exercise, displayMode: DisplayMode): ExerciseMuscleMap[] {
  return exercise.targetMuscles.filter((target) => isRoleVisible(target.role, displayMode));
}

export function getTargetMap(exercise: Exercise, displayMode: DisplayMode): Map<string, ExerciseMuscleMap> {
  return new Map(getVisibleTargets(exercise, displayMode).map((target) => [target.muscleId, target]));
}

export function groupTargetsByRole(exercise: Exercise): Record<MuscleRole, Muscle[]> {
  const groups: Record<MuscleRole, Muscle[]> = {
    primary: [],
    secondary: [],
    stabilizer: [],
    warning: [],
  };

  for (const target of exercise.targetMuscles) {
    const muscle = musclesById.get(target.muscleId);
    if (muscle) {
      groups[target.role].push(muscle);
    }
  }

  return groups;
}
