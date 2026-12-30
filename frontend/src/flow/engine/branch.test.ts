import { describe, expect, test } from "vite-plus/test";

import type { ConditionNode } from "@/components/Node/utils/evaluateCondition";

import { StepSchema, type BranchArm, type BranchStep } from "../schema";
import { selectAutoArms, stashBranchConditions, switchBranchMode } from "./branch";

const rule = (flagKey: string, value: string): ConditionNode => ({
  type: "rule",
  id: `r-${flagKey}`,
  flagKey,
  operator: "equals",
  value,
  valueType: "literal",
});

const arm = (id: string, overrides: Partial<BranchArm> = {}): BranchArm => ({
  id,
  label: id,
  steps: [],
  ...overrides,
});

const autoBranch = (branches: BranchArm[], matchMode: BranchStep["matchMode"]): BranchStep => ({
  id: "br",
  type: "Branch",
  title: "分岐",
  memo: "",
  autoAdvance: false,
  mode: "auto",
  matchMode,
  flagName: "",
  branches,
});

describe("selectAutoArms (first)", () => {
  test("最初にマッチした条件枝を返す", () => {
    const step = autoBranch(
      [arm("a", { condition: rule("team", "red") }), arm("b", { condition: rule("team", "blue") })],
      "first",
    );
    expect(selectAutoArms(step, { team: "blue" })).toEqual(["b"]);
  });

  test("どれもマッチしなければデフォルト枝 (末尾の条件なし) を返す", () => {
    const step = autoBranch(
      [arm("a", { condition: rule("team", "red") }), arm("default")],
      "first",
    );
    expect(selectAutoArms(step, { team: "green" })).toEqual(["default"]);
  });

  test("デフォルト枝が条件枝より前にあっても条件にマッチする枝を優先する", () => {
    const step = autoBranch(
      [arm("default"), arm("a", { condition: rule("team", "red") })],
      "first",
    );
    expect(selectAutoArms(step, { team: "red" })).toEqual(["a"]);
    expect(selectAutoArms(step, { team: "green" })).toEqual(["default"]);
  });

  test("デフォルト枝も無くマッチしなければ空", () => {
    const step = autoBranch([arm("a", { condition: rule("team", "red") })], "first");
    expect(selectAutoArms(step, { team: "green" })).toEqual([]);
  });
});

describe("selectAutoArms (all)", () => {
  test("マッチした全条件枝を順に返す", () => {
    const step = autoBranch(
      [
        arm("a", { condition: rule("x", "1") }),
        arm("b", { condition: rule("y", "1") }),
        arm("c", { condition: rule("z", "1") }),
      ],
      "all",
    );
    expect(selectAutoArms(step, { x: "1", z: "1" })).toEqual(["a", "c"]);
  });

  test("1つもマッチしなければデフォルト枝にフォールバック", () => {
    const step = autoBranch([arm("a", { condition: rule("x", "1") }), arm("default")], "all");
    expect(selectAutoArms(step, { x: "0" })).toEqual(["default"]);
  });

  test("デフォルト枝も無くマッチしなければ空", () => {
    const step = autoBranch([arm("a", { condition: rule("x", "1") })], "all");
    expect(selectAutoArms(step, { x: "0" })).toEqual([]);
  });
});

describe("switchBranchMode", () => {
  const fallbackRule = (): ConditionNode => rule("fallback", "");

  test("auto -> select -> auto で既存の条件とデフォルト枝を復元する", () => {
    const condA = rule("clue_found", "true");
    const initial = [arm("a", { condition: condA }), arm("default")];

    const stashed = stashBranchConditions(initial);
    const inSelect = switchBranchMode(initial, "select", undefined, fallbackRule);

    expect(inSelect.map((b) => b.condition)).toEqual([undefined, undefined]);
    expect(StepSchema.safeParse({ ...autoBranch(inSelect, "first"), mode: "select" }).success).toBe(
      true,
    );

    const backToAuto = switchBranchMode(inSelect, "auto", stashed, fallbackRule);

    expect(backToAuto[0].condition).toEqual(condA);
    expect(backToAuto[1].condition).toBeUndefined();
    expect(StepSchema.safeParse(autoBranch(backToAuto, "first")).success).toBe(true);
  });

  test("全枝に条件がある場合も auto -> select -> auto で末尾を含め全条件を復元する", () => {
    const condA = rule("team", "red");
    const condB = rule("team", "blue");
    const initial = [arm("a", { condition: condA }), arm("b", { condition: condB })];

    const stashed = stashBranchConditions(initial);
    const inSelect = switchBranchMode(initial, "select", undefined, fallbackRule);
    const backToAuto = switchBranchMode(inSelect, "auto", stashed, fallbackRule);

    expect(backToAuto[0].condition).toEqual(condA);
    expect(backToAuto[1].condition).toEqual(condB);
    expect(StepSchema.safeParse(autoBranch(backToAuto, "first")).success).toBe(true);
  });

  test("select モード中に枝を追加して auto に戻してもスキーマ違反にならず既存条件を復元する", () => {
    const condA = rule("clue_found", "true");
    const initial = [arm("a", { condition: condA }), arm("default")];

    const stashed = stashBranchConditions(initial);
    const inSelect = [...switchBranchMode(initial, "select", undefined, fallbackRule), arm("c")];
    const backToAuto = switchBranchMode(inSelect, "auto", stashed, fallbackRule);

    expect(backToAuto[0].condition).toEqual(condA);
    expect(backToAuto[1].condition).toEqual(fallbackRule());
    expect(backToAuto[2].condition).toBeUndefined();
    expect(StepSchema.safeParse(autoBranch(backToAuto, "first")).success).toBe(true);
  });

  test("退避が無い select モードから auto に切り替えると末尾以外へ初期条件を付与する", () => {
    const inSelect = [arm("a"), arm("b")];
    const toAuto = switchBranchMode(inSelect, "auto", undefined, fallbackRule);

    expect(toAuto[0].condition).toEqual(fallbackRule());
    expect(toAuto[1].condition).toBeUndefined();
    expect(StepSchema.safeParse(autoBranch(toAuto, "first")).success).toBe(true);
  });
});
