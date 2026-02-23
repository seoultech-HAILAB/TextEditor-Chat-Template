"use client";

import type { UIMessage } from "ai";
import { useCallback, useMemo, useState } from "react";
import { ChatPane } from "@/components/chat/ChatPane";
import { EditorPane } from "@/components/editor/EditorPane";
import { SplitLayout } from "@/components/layout/SplitLayout";
import styles from "./page.module.css";

export default function Home() {
  const [editorText, setEditorText] = useState("");
  const [editorHtml, setEditorHtml] = useState("");
  const [chatMessages, setChatMessages] = useState<UIMessage[]>([]);
  const [isEnded, setIsEnded] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [dialog, setDialog] = useState<
    | { type: "success"; id: string; fileName: string }
    | { type: "error"; message: string }
    | null
  >(null);

  const handleContentChange = useCallback((content: { text: string; html: string }) => {
    setEditorText(content.text);
    setEditorHtml(content.html);
  }, []);

  const handleMessagesChange = useCallback((messages: UIMessage[]) => {
    setChatMessages(messages);
  }, []);

  const submitPayload = useMemo(
    () => ({
      editorText,
      editorHtml,
      messages: chatMessages,
    }),
    [editorText, editorHtml, chatMessages],
  );

  const handleSubmit = useCallback(async () => {
    if (isEnded || isSubmitting) return;
    setIsSubmitting(true);
    setDialog(null);
    try {
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(submitPayload),
      });

      if (!res.ok) {
        throw new Error((await res.text()) || "Failed to submit.");
      }

      const json = (await res.json()) as { ok: true; id: string; fileName: string };
      setIsEnded(true);
      setDialog({ type: "success", id: json.id, fileName: json.fileName });

      void fetch("/api/log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event: "submit",
          messages: submitPayload.messages,
          meta: { submissionId: json.id, fileName: json.fileName },
        }),
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      setDialog({ type: "error", message });
    } finally {
      setIsSubmitting(false);
    }
  }, [isEnded, isSubmitting, submitPayload]);

  return (
    <>
      <SplitLayout
        left={
          <EditorPane
            disabled={isEnded || isSubmitting}
            onContentChange={handleContentChange}
            onSubmit={handleSubmit}
          />
        }
        right={<ChatPane disabled={isEnded} onMessagesChange={handleMessagesChange} />}
      />

      {dialog && (
        <div className={styles.overlay} role="dialog" aria-modal="true">
          <div className={styles.modal}>
            <h3 className={styles.title}>
              {dialog.type === "success" ? "제출 완료" : "제출 실패"}
            </h3>
            <p className={styles.body}>
              {dialog.type === "success"
                ? "세션이 종료되었습니다. 대화 내용과 에디터 내용을 저장했습니다."
                : dialog.message}
            </p>
            {dialog.type === "success" && (
              <pre className={styles.code}>
                {"data/submissions/"}
                {dialog.fileName}
              </pre>
            )}
            <div className={styles.actions}>
              <button className={styles.button} type="button" onClick={() => setDialog(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
