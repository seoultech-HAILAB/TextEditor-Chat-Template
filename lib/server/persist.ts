import { appendFile, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";

function getDataDir() {
  return path.join(process.cwd(), "data");
}

function safeTimestampForFilename(date = new Date()) {
  return date.toISOString().replace(/[:.]/g, "-");
}

export async function appendJsonl({
  fileName,
  entry,
}: {
  fileName: string;
  entry: unknown;
}) {
  const dataDir = getDataDir();
  await mkdir(dataDir, { recursive: true });
  const filePath = path.join(dataDir, fileName);
  await appendFile(filePath, `${JSON.stringify(entry)}\n`, "utf8");
}

export async function writeSubmission({
  editorText,
  editorHtml,
  messages,
}: {
  editorText: string;
  editorHtml?: string;
  messages: unknown;
}) {
  const id = randomUUID();
  const timestamp = safeTimestampForFilename();
  const dataDir = getDataDir();
  const submissionsDir = path.join(dataDir, "submissions");
  await mkdir(submissionsDir, { recursive: true });

  const fileName = `${timestamp}_${id}.json`;
  const filePath = path.join(submissionsDir, fileName);

  const payload = {
    id,
    submittedAt: new Date().toISOString(),
    editorText,
    editorHtml,
    messages,
  };

  await writeFile(filePath, JSON.stringify(payload, null, 2), "utf8");

  return { id, fileName };
}

