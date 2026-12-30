import {
  evaluateConditionNode,
  type ConditionNode,
} from "@/components/Node/utils/evaluateCondition";

import type { BranchArm, BranchStep } from "../schema";

export type StashedBranchConditions = Map<string, ConditionNode | undefined>;

export const stashBranchConditions = (
  branches: ReadonlyArray<BranchArm>,
): StashedBranchConditions => new Map(branches.map((arm) => [arm.id, arm.condition]));

export const switchBranchMode = (
  branches: ReadonlyArray<BranchArm>,
  mode: BranchStep["mode"],
  stashed: StashedBranchConditions | undefined,
  createFallbackCondition: () => ConditionNode,
): BranchArm[] => {
  if (mode === "select") {
    return branches.map((arm) => ({ ...arm, condition: undefined }));
  }

  const lastIndex = branches.length - 1;
  return branches.map((arm, index) => {
    const restored = arm.condition ?? stashed?.get(arm.id);
    if (index === lastIndex) {
      return { ...arm, condition: restored };
    }
    return { ...arm, condition: restored ?? createFallbackCondition() };
  });
};

export const selectAutoArms = (step: BranchStep, flags: Record<string, string>): string[] => {
  if (step.matchMode === "all") {
    const matched = step.branches
      .filter((arm) => arm.condition !== undefined && evaluateConditionNode(arm.condition, flags))
      .map((arm) => arm.id);
    if (matched.length > 0) return matched;
    const defaultArm = step.branches.find((arm) => arm.condition === undefined);
    return defaultArm ? [defaultArm.id] : [];
  }

  const matched = step.branches.find(
    (arm) => arm.condition !== undefined && evaluateConditionNode(arm.condition, flags),
  );
  if (matched) return [matched.id];
  const defaultArm = step.branches.find((arm) => arm.condition === undefined);
  return defaultArm ? [defaultArm.id] : [];
};
