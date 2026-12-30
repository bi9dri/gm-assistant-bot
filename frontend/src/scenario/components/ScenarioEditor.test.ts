import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test } from "vite-plus/test";

import { Template } from "@/db";
import { ToastProvider } from "@/toast/ToastProvider";

import { ScenarioEditor } from "./ScenarioEditor";

const createTemplate = (): Template =>
  Object.assign(Object.create(Template.prototype) as Template, {
    id: 1,
    name: "テストシナリオ",
    flowData: JSON.stringify({ version: 1, sections: [] }),
    scenarioData: JSON.stringify({
      version: 2,
      doc: {
        type: "doc",
        content: [
          { type: "heading", attrs: { level: 1 }, content: [{ type: "text", text: "導入" }] },
          { type: "paragraph", content: [{ type: "text", text: "本文" }] },
        ],
      },
      steps: [],
    }),
    gameFlags: JSON.stringify({ clue_found: "false" }),
    createdAt: new Date("2026-01-01T00:00:00Z"),
    updatedAt: new Date("2026-01-01T00:00:00Z"),
  });

describe("ScenarioEditor responsive layout", () => {
  test("モバイル幅では縦積みレイアウトとし、3カラム固定幅グリッドを lg 以上に限定する", () => {
    const html = renderToStaticMarkup(
      createElement(
        ToastProvider,
        null,
        createElement(ScenarioEditor, { template: createTemplate() }),
      ),
    );

    expect(html).toContain(
      "lg:grid-cols-[minmax(180px,0.6fr)_minmax(420px,1.8fr)_minmax(280px,1fr)]",
    );
    expect(html).not.toMatch(/(?<!lg:)grid-cols-\[minmax\(180px,0\.6fr\)/);
    expect(html).toContain("flex-col");
    expect(html).toContain("目次");
    expect(html).toContain("ゲームフラグ (初期値)");
  });
});
