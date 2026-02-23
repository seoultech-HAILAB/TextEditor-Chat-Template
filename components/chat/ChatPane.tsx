"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { useEffect, useMemo, useRef, useState } from "react";
import styles from "./ChatPane.module.css";

type ChatPaneProps = {
  disabled?: boolean;
  onMessagesChange?: (messages: UIMessage[]) => void;
};

function messageToText(message: UIMessage): string {
  return message.parts
    .filter((part): part is { type: "text"; text: string } => part.type === "text")
    .map((part) => part.text)
    .join("");
}

export function ChatPane({ disabled = false, onMessagesChange }: ChatPaneProps) {
  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/chat",
      }),
    [],
  );

  const messagesRef = useRef<UIMessage[]>([]);

  const { messages, sendMessage, status, stop, error, clearError } = useChat({
    transport,
    onFinish: ({ messages, finishReason, isAbort, isError, isDisconnect }) => {
      void fetch("/api/log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event: "chat_finish",
          messages,
          meta: { finishReason, isAbort, isError, isDisconnect },
        }),
      });
    },
    onError: (err) => {
      void fetch("/api/log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event: "chat_error",
          error: err.message,
          messages: messagesRef.current,
        }),
      });
    },
  });

  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const isBusy = status === "submitted" || status === "streaming";

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length, status]);

  useEffect(() => {
    messagesRef.current = messages;
    onMessagesChange?.(messages);
  }, [messages, onMessagesChange]);

  async function submitInput() {
    const text = input.trim();
    if (!text) return;
    if (disabled) return;
    if (isBusy) return;
    setInput("");
    await sendMessage({ text });
    // NOTE (kept for reference): previously sent editor content as request body.
    // await sendMessage({ text }, { body: { editorText } });
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    await submitInput();
  }

  async function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key !== "Enter") return;
    if (e.shiftKey) return;
    if (e.nativeEvent.isComposing) return;
    if (disabled || isBusy) return;
    e.preventDefault();
    await submitInput();
  }

  return (
    <section className={styles.root}>
      <header className={styles.header}>
        <h2 className={styles.title}>Chat</h2>
        <div className={styles.actions}>
          <span className={styles.status}>{status}</span>
          {isBusy && (
            <button className={styles.button} type="button" onClick={() => stop()}>
              Stop
            </button>
          )}
          {error && (
            <button className={styles.button} type="button" onClick={() => clearError()}>
              Clear error
            </button>
          )}
        </div>
      </header>

      <div className={styles.messages}>
        {messages.length === 0 ? (
          <div className={styles.empty}>
            Ask a question.
          </div>
        ) : (
          messages.map((m) => {
            const text = messageToText(m);
            return (
              <div
                key={m.id}
                className={`${styles.messageRow} ${
                  m.role === "user" ? styles.userRow : styles.assistantRow
                }`}
              >
                <div className={styles.bubble}>
                  <div className={styles.role}>{m.role}</div>
                  <div className={styles.text}>{text || "(non-text message)"}</div>
                </div>
              </div>
            );
          })
        )}
        {isBusy && (
          <div className={`${styles.messageRow} ${styles.assistantRow}`}>
            <div className={styles.bubble}>
              <div className={styles.role}>assistant</div>
              <div className={styles.typing}>
                <span className={styles.dot} />
                <span className={styles.dot} />
                <span className={styles.dot} />
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {error && <div className={styles.error}>{error.message}</div>}

      <form className={styles.composer} onSubmit={onSubmit}>
        <textarea
          className={styles.input}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={disabled ? "Session ended." : "Type a message…"}
          rows={3}
          disabled={disabled || status === "submitted"}
        />
        <button
          className={styles.send}
          type="submit"
          disabled={
            disabled || isBusy || input.trim().length === 0
          }
        >
          Send
        </button>
      </form>
    </section>
  );
}
