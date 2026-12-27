<script setup lang="ts">
import { computed, ref, watch } from "vue";
import MarkdownContent from "@ictsc/ui/components/MarkdownContent.vue";
import { answerLength, type AttachmentFile } from "@ictsc/ui/attachments";
import TabHint from "@ictsc/ui/components/TabHint.vue";
import { useTabIndent } from "@ictsc/ui/textarea";
import AnswerAttachments from "./AnswerAttachments.vue";
import AnswerConfirmDialog from "./AnswerConfirmDialog.vue";
import AnswerResizer from "./AnswerResizer.vue";

const body = defineModel<string>("body", { required: true });
const attachments = defineModel<AttachmentFile[]>("attachments", {
  default: () => [],
});
/** Answer panel width in pixels; undefined keeps the layout default. */
const width = defineModel<number | undefined>("width");
/** Answer field height in pixels; undefined keeps the layout default. */
const height = defineModel<number | undefined>("height");
const props = defineProps<{
  /** The content grid, whose width bounds the answer panel. */
  container?: HTMLElement | null;
  /** Answers are being accepted now. */
  open: boolean;
  /** Why they are not: too early, or over. */
  closedReason?: string;
  sending: boolean;
  submitted: boolean;
  /** Seconds until the team can answer again; 0 when not cooling down. */
  cooldownSeconds: number;
  /** ISO time of the last draft save in this browser. */
  savedAt: string;
  saveError: string;
  actionError?: unknown;
  /** Characters allowed, not counting line breaks. */
  maxLength: number;
  allowAttachments: boolean;
}>();
const emit = defineEmits<{ submit: [] }>();

const preview = ref(false);
const confirming = ref(false);
const editor = ref<HTMLTextAreaElement | null>(null);
const previewHeight = ref<string>();
const { onKeydown, onBlur, hintVisible } = useTabIndent();
const length = computed(() => answerLength(body.value));
const remaining = computed(() => props.maxLength - length.value);
const canSubmit = computed(
  () =>
    props.open &&
    props.cooldownSeconds <= 0 &&
    !props.sending &&
    body.value.trim() !== "" &&
    remaining.value >= 0,
);
// The preview keeps the editor's size and scrolls inside it. A dragged
// height wins over the copied one so dragging during preview is visible.
const previewStyle = computed(() => ({
  height: height.value ? `${height.value}px` : previewHeight.value,
}));
watch(
  preview,
  (showing) => {
    if (showing && editor.value?.offsetHeight)
      previewHeight.value = `${editor.value.offsetHeight}px`;
  },
  { flush: "pre" },
);

/**
 * Files dropped outside the attachment area are ignored, so the browser does
 * not open them and leave the page.
 */
function ignoreFileDrop(event: DragEvent) {
  if (event.defaultPrevented || !event.dataTransfer?.types.includes("Files"))
    return;
  event.preventDefault();
  event.dataTransfer.dropEffect = "none";
}
function confirm() {
  // The form shows progress and errors, so the dialog closes right away.
  confirming.value = false;
  emit("submit");
}
</script>
<template>
  <section class="answer-section">
    <form
      class="answer-form"
      @submit.prevent="canSubmit && (confirming = true)"
      @dragover="ignoreFileDrop"
      @drop="ignoreFileDrop"
    >
      <h2 class="visually-hidden">回答</h2>
      <label class="visually-hidden" for="answer">回答</label>
      <!-- Attached to the field they switch, at the corner where reading and
           writing start. -->
      <div class="answer-views" role="group" aria-label="回答欄の表示">
        <button type="button" :aria-pressed="!preview" @click="preview = false">
          編集
        </button>
        <button type="button" :aria-pressed="preview" @click="preview = true">
          プレビュー
        </button>
        <div class="answer-heading-tools">
          <p v-if="saveError" role="alert">{{ saveError }}</p>
          <span v-else-if="savedAt" class="draft-save-status">
            <button
              class="draft-save-icon"
              type="button"
              :aria-label="`このブラウザに保存済み ${new Date(savedAt).toLocaleTimeString('ja-JP')}`"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <!-- Floppy disk with a check mark: saved in this browser. -->
                <path
                  d="M4 5.5A1.5 1.5 0 0 1 5.5 4h11l3.5 3.5v11a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5z"
                />
                <path d="M8 4v4.5h7V4" />
                <path d="M9 14.5l2 2 4-4" />
              </svg>
            </button>
            <span class="draft-save-tooltip" role="tooltip">
              このブラウザに保存済み
              <time :datetime="savedAt">{{
                new Date(savedAt).toLocaleTimeString("ja-JP")
              }}</time>
            </span>
          </span>
        </div>
      </div>
      <div class="answer-edit-area">
        <div v-show="!preview" class="answer-editor">
          <textarea
            id="answer"
            ref="editor"
            v-model="body"
            rows="8"
            required
            :disabled="!open || sending"
            :aria-describedby="'answer-length'"
            :style="height ? { height: `${height}px` } : undefined"
            placeholder="原因 / 実施した変更 / 復旧確認の結果を記入してください"
            @keydown="onKeydown"
            @blur="onBlur"
          />
          <TabHint :visible="hintVisible" />
        </div>
        <div
          v-if="preview"
          class="answer-preview"
          aria-label="回答のプレビュー"
          tabindex="0"
          :style="previewStyle"
        >
          <MarkdownContent
            v-if="body.trim()"
            :source="body"
            block-external-images
            diagrams
          />
          <p v-else class="answer-preview-empty">回答が入力されていません</p>
        </div>
        <AnswerResizer
          v-model:width="width"
          v-model:height="height"
          :container="props.container ?? null"
          :field="editor"
        />
      </div>
      <!-- One line that is always there, so nothing moves when it speaks. -->
      <div class="answer-state">
        <p v-if="!open" role="status">{{ closedReason }}</p>
        <p v-else-if="cooldownSeconds" role="status">
          {{ submitted ? "提出しました。" : "" }}再提出まで
          {{ Math.floor(cooldownSeconds / 60) }}分{{ cooldownSeconds % 60 }}秒
        </p>
        <p v-else-if="submitted" role="status">回答を提出しました</p>
        <p
          id="answer-length"
          class="answer-length"
          :class="{ 'is-over': remaining < 0 }"
          aria-live="polite"
        >
          {{ length.toLocaleString() }} / {{ maxLength.toLocaleString() }} 文字
          <span class="visually-hidden">（改行を除く）</span>
        </p>
      </div>
      <AnswerAttachments
        v-if="allowAttachments"
        v-model="attachments"
        v-model:width="width"
        :open="open"
        :sending="sending"
        :container="props.container ?? null"
      />
      <div class="answer-actions">
        <button class="button-primary button-submit" :disabled="!canSubmit">
          {{ sending ? "提出中…" : "回答を提出" }}
        </button>
      </div>
    </form>
    <div v-if="actionError" role="alert" class="state-message error-message">
      {{
        actionError instanceof Error ? actionError.message : String(actionError)
      }}
    </div>
    <AnswerConfirmDialog
      v-model:open="confirming"
      :body="body"
      :attachments="attachments"
      :length="length"
      :max-length="maxLength"
      :sending="sending"
      @confirm="confirm"
    />
  </section>
</template>
<style scoped>
.answer-state {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 40px;
  font-family: var(--sans-id);
  font-variant-numeric: tabular-nums;
}
.answer-state p {
  margin: 0;
  font-weight: 600;
}
.answer-heading-tools {
  display: flex;
  margin-left: auto;
  align-items: center;
  gap: 12px;
}
.answer-views {
  display: flex;
}
.answer-views button[aria-pressed] {
  height: 40px;
  padding: 0 16px;
  border: 0;
  background: transparent;
  color: var(--muted);
  cursor: pointer;
  font-family: var(--sans-id);
  font-weight: 600;
}
/* The current view's tab is one white sheet with the field under it. */
.answer-views button[aria-pressed="true"] {
  background: var(--write);
  color: var(--ink);
}
.answer-views button[aria-pressed="false"]:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}
.answer-views button:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: -4px;
}
.answer-preview {
  min-height: 240px;
  max-height: 70vh;
  padding: 24px;
  overflow: auto;
  background: var(--write);
  overflow-wrap: anywhere;
}
/* Wraps the editor and its preview so the corner handle sits outside the
   box and stays visible in both modes. */
.answer-edit-area {
  position: relative;
}
.answer-editor {
  position: relative;
}
.answer-editor textarea {
  display: block;
  padding: 24px;
  border: 0;
  font-family: "IBM Plex Mono", "Noto Sans JP", monospace;
  /* The corner handle resizes both the panel width and this height, so the
     native corner is replaced by it. */
  resize: none;
}
.answer-preview :deep(.markdown > :first-child) {
  margin-top: 0;
}
.answer-preview-empty {
  color: var(--muted);
}
.answer-state .answer-length {
  margin-left: auto;
  color: var(--muted);
  font-weight: 400;
  font-size: var(--type-caption);
  text-align: right;
  font-variant-numeric: tabular-nums;
  line-height: var(--leading-caption);
}
.answer-length.is-over {
  color: var(--accent);
  font-weight: 700;
}
/* Tall enough to write in, with the button still in view under it. */
@media (min-width: 1001px) {
  .answer-editor textarea {
    height: round(down, clamp(240px, 100vh - 440px, 800px), 8px);
  }
  .answer-form:has(.answer-attachments) .answer-editor textarea {
    height: round(down, clamp(240px, 100vh - 504px, 800px), 8px);
  }
}
.button-submit {
  min-height: 64px;
  font-size: var(--type-lead);
  font-weight: 700;
  letter-spacing: 0;
}
</style>
