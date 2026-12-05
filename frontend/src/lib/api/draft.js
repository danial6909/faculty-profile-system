import { createMockDocument, getMockContext } from "./mock/draft";

const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS !== "false";

// Mock: در حافظه‌ی پروسه‌ی سرور. با ری‌استارت سرور به حالت اول برمی‌گردد.
globalThis.__mockDraft ??= { revision: 1, document: createMockDocument() };

/** @returns {Promise<{ revision: number, document: object }>}  قرارداد: GET /panel/profile/draft */
export async function getDraft() {
  if (USE_MOCKS) return structuredClone(globalThis.__mockDraft);
  throw new Error("API واقعی هنوز وصل نشده است.");
}

/** قرارداد: PUT /panel/profile/draft با If-Match (قفل خوش‌بینانه) */
export async function saveDraft(document, revision) {
  if (!USE_MOCKS) throw new Error("API واقعی هنوز وصل نشده است.");
  const store = globalThis.__mockDraft;
  if (revision !== store.revision) {
    const err = new Error("revision_conflict");
    err.code = "revision_conflict";
    throw err;
  }
  store.document = structuredClone(document);
  store.revision += 1;
  return { revision: store.revision, savedAt: new Date().toISOString() };
}

/** داده‌ی فقط‌خواندنی استاد (دانشکده، رتبه، مقالات) */
export async function getProfessorContext() {
  if (USE_MOCKS) return getMockContext();
  throw new Error("API واقعی هنوز وصل نشده است.");
}