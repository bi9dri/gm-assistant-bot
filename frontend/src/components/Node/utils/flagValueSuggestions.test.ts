import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test } from "vite-plus/test";

import { FlagValueSelector } from "./FlagValueSelector";
import { collectFlagValueSuggestions } from "./flagValueSuggestions";
import { TemplateResourcesOverrideProvider } from "./useTemplateResources";

describe("collectFlagValueSuggestions", () => {
  test("初期値が false のみのフラグには true も候補に含める", () => {
    const suggestions = collectFlagValueSuggestions(
      [{ key: "clue_found", values: ["false"] }],
      "clue_found",
    );
    expect(suggestions).toEqual(["false", "true"]);
  });

  test("初期値が true のみのフラグには false も候補に含める", () => {
    const suggestions = collectFlagValueSuggestions(
      [{ key: "is_open", values: ["true"] }],
      "is_open",
    );
    expect(suggestions).toEqual(["true", "false"]);
  });

  test("真偽値以外の候補は重複・空白を除去してそのまま返す", () => {
    const suggestions = collectFlagValueSuggestions(
      [
        { key: "team", values: [" red ", "", "blue"] },
        { key: "team", values: ["red", "green"] },
        { key: "other", values: ["ignored"] },
      ],
      "team",
    );
    expect(suggestions).toEqual(["red", "blue", "green"]);
  });

  test("該当フラグに候補が無ければ空配列を返す", () => {
    expect(collectFlagValueSuggestions([], "clue_found")).toEqual([]);
  });
});

describe("FlagValueSelector", () => {
  test("既存候補が false のみでも任意入力できるテキスト input と datalist を描画する", () => {
    const html = renderToStaticMarkup(
      createElement(
        TemplateResourcesOverrideProvider,
        {
          value: {
            roles: [],
            channels: [],
            gameFlags: [{ key: "clue_found", values: ["false"], sourceNodeId: "initial" }],
          },
        },
        createElement(FlagValueSelector, {
          nodeId: "branch-1",
          flagKey: "clue_found",
          value: "true",
          onChange: () => {},
          placeholder: "値",
        }),
      ),
    );

    expect(html).toContain("<input");
    expect(html).toContain('type="text"');
    expect(html).toContain('value="true"');
    expect(html).toContain("<datalist");
    expect(html).toContain('value="false"');
    expect(html).not.toContain("<button");
  });

  test("候補が無いフラグでは datalist を描画せずテキスト input のみ描画する", () => {
    const html = renderToStaticMarkup(
      createElement(
        TemplateResourcesOverrideProvider,
        {
          value: {
            roles: [],
            channels: [],
            gameFlags: [],
          },
        },
        createElement(FlagValueSelector, {
          nodeId: "branch-1",
          flagKey: "custom_flag",
          value: "custom_value",
          onChange: () => {},
        }),
      ),
    );

    expect(html).toContain("<input");
    expect(html).toContain('value="custom_value"');
    expect(html).not.toContain("<datalist");
  });
});
