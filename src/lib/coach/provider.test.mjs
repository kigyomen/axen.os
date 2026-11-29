// streamCoachReply()(src/lib/coach/provider.ts)のテスト。
// 通常の回答でpropose_actionsが呼ばれなかったときだけ、回答本文から提案を取り出す
// 追加リクエストを1回だけ行うこと、失敗しても回答には影響しないことを確かめる。
//
// 実行方法(Node.js 22.15以降。試験的機能 registerHooks / mock.module を使う):
//   node --import ./src/test-support/register-alias.mjs --experimental-test-module-mocks --test src/lib/coach/provider.test.mjs
//
// 本物のAnthropic APIには接続しない。Anthropicクライアントは偽物に差し替える。
import { test, mock, beforeEach } from "node:test";
import assert from "node:assert/strict";

const MARKER = "\u0000COACH_ACTIONS\u0000";

const state = {
  streamContent: [],
  stopReason: "end_turn",
  createImpl: null,
  createCalls: [],
};

mock.module("server-only", { namedExports: {} });

mock.module(new URL("../anthropic/client.ts", import.meta.url).href, {
  namedExports: {
    COACH_MODEL: "main-model",
    getAnthropicClient: () => ({
      messages: {
        stream: () => ({
          async *[Symbol.asyncIterator]() {
            for (const block of state.streamContent) {
              if (block.type === "text") {
                yield { type: "content_block_delta", delta: { type: "text_delta", text: block.text } };
              }
            }
          },
          finalMessage: async () => ({
            id: "msg",
            type: "message",
            role: "assistant",
            model: "main-model",
            content: state.streamContent,
            stop_reason: state.stopReason,
            stop_sequence: null,
            usage: { input_tokens: 100, output_tokens: 50 },
          }),
        }),
        create: async (params, options) => {
          state.createCalls.push({ params, options });
          return state.createImpl(params);
        },
      },
    }),
  },
});

delete process.env.COACH_MOCK_MODE;

const { streamCoachReply } = await import(new URL("./provider.ts", import.meta.url).href);

async function run() {
  let out = "";
  for await (const chunk of streamCoachReply({
    systemPrompt: "system",
    messages: [
      { role: "user", content: "過去の質問" },
      { role: "assistant", content: "過去の回答" },
      { role: "user", content: "価格を決めたい" },
    ],
    userMessage: "価格を決めたい",
    context: {},
  })) {
    out += chunk;
  }
  const [text, json] = out.split(MARKER);
  return { text, data: json === undefined ? null : JSON.parse(json) };
}

const REPLY = "まずは競合3社の価格を調べてみましょう。";
const textBlock = { type: "text", text: REPLY, citations: null };
const toolMessage = (input) => ({
  content: [{ type: "tool_use", id: "t", name: "propose_actions", input }],
  stop_reason: "tool_use",
});

beforeEach(() => {
  state.streamContent = [textBlock];
  state.stopReason = "end_turn";
  state.createCalls = [];
  state.createImpl = async () => {
    throw new Error("create should not be called");
  };
});

test("1. 通常どおりツールが呼ばれた場合、追加の通信は発生しない", async () => {
  state.streamContent = [
    textBlock,
    {
      type: "tool_use",
      id: "t",
      name: "propose_actions",
      input: { tasks: [{ title: "競合3社の価格を調べる" }], next_step_suggestions: [] },
    },
  ];
  state.stopReason = "tool_use";
  const { text, data } = await run();
  assert.equal(text, REPLY);
  assert.equal(data.tasks.length, 1);
  assert.equal(state.createCalls.length, 0);
});

test("2・3・6. ツールが呼ばれなかった場合だけ、追加の通信が1回だけ発生し、提案データが作られる", async () => {
  state.createImpl = async () =>
    toolMessage({
      tasks: [{ title: "競合3社の価格を調べる" }],
      goals: [],
      ideas: [],
      next_step_suggestions: [{ label: "競合の価格を調べる", message: "競合3社の価格を一緒に調べたい" }],
    });
  const { text, data } = await run();
  assert.equal(text, REPLY);
  assert.equal(state.createCalls.length, 1);
  assert.deepEqual(data.tasks.map((t) => t.title), ["競合3社の価格を調べる"]);
  assert.deepEqual(data.nextSteps, [{ label: "競合の価格を調べる", message: "競合3社の価格を一緒に調べたい" }]);

  // 追加の通信の中身: 安価なモデル・ツールの強制・thinking無効・自動リトライ無し・回答本文だけ
  const { params, options } = state.createCalls[0];
  assert.equal(params.model, "claude-haiku-5-5");
  assert.deepEqual(params.tool_choice, { type: "tool", name: "propose_actions" });
  assert.deepEqual(params.thinking, { type: "disabled" });
  assert.equal(params.tools[0].name, "propose_actions");
  assert.equal(options.maxRetries, 0);
  assert.equal(params.messages.length, 1);
  assert.match(params.messages[0].content, /^<assistant_reply>\n/);
  assert.ok(params.messages[0].content.includes(REPLY));
  // 通常の回答用のsystem prompt(事業データを含む)・会話履歴・今回の質問は送らない
  assert.notEqual(params.system, "system");
  const sent = JSON.stringify(params.messages) + params.system;
  for (const notSent of ["過去の質問", "過去の回答", "価格を決めたい"]) {
    assert.ok(!sent.includes(notSent), `送ってはいけない内容: ${notSent}`);
  }
});

test("4. 追加の通信が失敗しても、回答はそのまま返り、例外にならない", async () => {
  state.createImpl = async () => {
    throw new Error("network down");
  };
  const { text, data } = await run();
  assert.equal(text, REPLY);
  assert.equal(data, null);
  assert.equal(state.createCalls.length, 1);
});

test("5. 追加の通信で返った提案データが不正なら、ボタン用のデータを付けない", async () => {
  state.createImpl = async () =>
    toolMessage({
      tasks: [{ title: "" }, { description: "タイトル無し" }],
      goals: [{ title: "数値の無い目標" }],
      ideas: "不正",
      next_step_suggestions: [{ label: "" }, "文字列だけ", { label: "a".repeat(41), message: "長すぎ" }],
    });
  const { text, data } = await run();
  assert.equal(text, REPLY);
  assert.equal(data, null);
});

test("5. 追加の通信でツールが返らなかった場合も、ボタン用のデータを付けない", async () => {
  state.createImpl = async () => ({ content: [{ type: "text", text: "提案なし" }], stop_reason: "end_turn" });
  const { data } = await run();
  assert.equal(data, null);
  assert.equal(state.createCalls.length, 1);
});

test("正常終了でない場合(上限で打ち切り)や本文が空の場合は、追加の通信をしない", async () => {
  state.stopReason = "max_tokens";
  await run();
  assert.equal(state.createCalls.length, 0);
  state.stopReason = "end_turn";
  state.streamContent = [];
  await run();
  assert.equal(state.createCalls.length, 0);
});
