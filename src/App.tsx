import { useEffect, useState, type DragEvent, type FormEvent } from "react";
import { AlertDialog } from "@base-ui/react/alert-dialog";
import { Dialog } from "@base-ui/react/dialog";
import { exhibits } from "./exhibits";

const STORAGE_KEY = "locus.room.v1";
const SLOT_COUNT = 5;

type RoomItem = {
  id: string;
  url: string;
  title: string;
  note: string;
  image: string;
};

type RoomSlots = Array<RoomItem | null>;

const defaultSlots: RoomSlots = exhibits.map((exhibit) => ({
  id: exhibit.id,
  url: exhibit.url,
  title: exhibit.title,
  note: "",
  image: exhibit.image,
}));

function isRoomItem(value: unknown): value is RoomItem {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<RoomItem>;
  return [item.id, item.url, item.title, item.note, item.image].every(
    (field) => typeof field === "string",
  );
}

function loadSlots(): RoomSlots {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return defaultSlots;
    const parsed: unknown = JSON.parse(stored);
    if (!Array.isArray(parsed) || parsed.length !== SLOT_COUNT) return defaultSlots;
    return parsed.map((item) => (item === null || isRoomItem(item) ? item : null));
  } catch {
    return defaultSlots;
  }
}

function hostnameFor(url: string) {
  return new URL(url).hostname.replace(/^www\./, "");
}

function App() {
  const [slots, setSlots] = useState<RoomSlots>(loadSlots);
  const [isEditing, setIsEditing] = useState(false);
  const [editingSlot, setEditingSlot] = useState<number | null>(null);
  const [editorMode, setEditorMode] = useState<"add" | "edit">("add");
  const [deletingSlot, setDeletingSlot] = useState<number | null>(null);
  const [dragSource, setDragSource] = useState<number | null>(null);
  const [formUrl, setFormUrl] = useState("");
  const [formNote, setFormNote] = useState("");
  const [formError, setFormError] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(slots));
  }, [slots]);

  const openEditor = (slotIndex: number) => {
    const item = slots[slotIndex];
    setEditorMode(item ? "edit" : "add");
    setEditingSlot(slotIndex);
    setFormUrl(item?.url ?? "");
    setFormNote(item?.note ?? "");
    setFormError("");
  };

  const saveItem = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (editingSlot === null) return;

    try {
      const normalized = new URL(formUrl.trim());
      if (!/^https?:$/.test(normalized.protocol)) throw new Error();
      const current = slots[editingSlot];
      const normalizedUrl = normalized.toString();
      const isSameUrl = current && new URL(current.url).toString() === normalizedUrl;
      const nextItem: RoomItem = {
        id: current?.id ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        url: normalizedUrl,
        title: isSameUrl ? current.title : hostnameFor(normalizedUrl),
        note: formNote.trim(),
        image: isSameUrl ? current.image : "/previews/placeholder.svg",
      };
      setSlots((currentSlots) =>
        currentSlots.map((item, index) => (index === editingSlot ? nextItem : item)),
      );
      setEditingSlot(null);
      setStatus("保存しました");
    } catch {
      setFormError("http:// または https:// から始まるURLを入力してください");
    }
  };

  const removeItem = () => {
    if (deletingSlot === null) return;
    setSlots((current) => current.map((item, index) => (index === deletingSlot ? null : item)));
    setDeletingSlot(null);
    setStatus("削除しました");
  };

  const swapSlots = (from: number, to: number) => {
    if (to < 0 || to >= SLOT_COUNT || from === to) return;
    setSlots((current) => {
      const next = [...current];
      [next[from], next[to]] = [next[to], next[from]];
      return next;
    });
  };

  const handleDrop = (event: DragEvent, target: number) => {
    event.preventDefault();
    if (dragSource !== null) swapSlots(dragSource, target);
    setDragSource(null);
  };

  return (
    <main className="locus-shell" id="top">
      <header className="site-header">
        <a className="wordmark" href="#top" aria-label="Locus home">locus</a>
        <div className="header-actions">
          <button type="button" onClick={() => setIsEditing((current) => !current)}>
            {isEditing ? "完了" : "編集"}
          </button>
        </div>
      </header>

      <section className={`url-collection${isEditing ? " is-editing" : ""}`} aria-label="展示中のURL">
        {slots.map((item, slotIndex) => (
          <div
            className={`gallery-slot${item ? "" : " is-empty"}`}
            key={slotIndex}
            onDragOver={(event) => isEditing && event.preventDefault()}
            onDrop={(event) => handleDrop(event, slotIndex)}
          >
            {item && !isEditing && (
              <a
                className="url-item"
                href={item.url}
                target="_blank"
                rel="noreferrer"
                aria-label={`${item.note || item.title}: ${item.url}`}
              >
                <span className="preview-image"><img src={item.image} alt="" /></span>
                <span className="preview-meta">
                  <strong>{item.note || item.title}</strong>
                  <span>{hostnameFor(item.url)}</span>
                </span>
              </a>
            )}

            {item && isEditing && (
              <article
                className="url-item editable-item"
                draggable
                onDragStart={() => setDragSource(slotIndex)}
                onDragEnd={() => setDragSource(null)}
              >
                <span className="preview-image"><img src={item.image} alt="" /></span>
                <span className="preview-meta">
                  <strong>{item.note || item.title}</strong>
                  <span>{hostnameFor(item.url)}</span>
                </span>
                <div className="item-actions">
                  <div className="move-actions">
                    <button type="button" onClick={() => swapSlots(slotIndex, slotIndex - 1)} disabled={slotIndex === 0} aria-label="一つ前の場所へ移動">←</button>
                    <button type="button" onClick={() => swapSlots(slotIndex, slotIndex + 1)} disabled={slotIndex === SLOT_COUNT - 1} aria-label="一つ後の場所へ移動">→</button>
                  </div>
                  <div className="management-actions">
                    <button className="icon-button" type="button" onClick={() => openEditor(slotIndex)} aria-label="URLを編集">
                      <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 20h9" />
                        <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
                      </svg>
                    </button>
                    <button className="icon-button delete-action" type="button" onClick={() => setDeletingSlot(slotIndex)} aria-label="URLを削除">
                      <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M4 7h16" />
                        <path d="M10 11v6M14 11v6" />
                        <path d="M6 7l1 14h10l1-14M9 7V4h6v3" />
                      </svg>
                    </button>
                  </div>
                </div>
              </article>
            )}

            {!item && isEditing && (
              <button className="empty-slot" type="button" onClick={() => openEditor(slotIndex)}>
                <span aria-hidden="true">＋</span>
                URLを追加
              </button>
            )}
          </div>
        ))}
      </section>

      <p className="sr-only" aria-live="polite">{status}</p>

      <Dialog.Root open={editingSlot !== null} onOpenChange={(open) => !open && setEditingSlot(null)}>
        <Dialog.Portal>
          <Dialog.Backdrop className="dialog-backdrop" />
          <Dialog.Viewport className="dialog-viewport">
            <Dialog.Popup className="item-dialog">
              <Dialog.Title>{editorMode === "edit" ? "URLを編集" : "URLを追加"}</Dialog.Title>
            <form onSubmit={saveItem}>
              <label>
                URL
                <input type="url" value={formUrl} onChange={(event) => setFormUrl(event.target.value)} placeholder="https://" autoFocus required />
              </label>
              <label>
                一言 <span>任意</span>
                <input type="text" value={formNote} onChange={(event) => setFormNote(event.target.value)} maxLength={60} />
              </label>
              {formError && <p className="form-error">{formError}</p>}
              <div className="dialog-actions">
                <Dialog.Close>キャンセル</Dialog.Close>
                <button className="primary-action" type="submit">保存</button>
              </div>
            </form>
            </Dialog.Popup>
          </Dialog.Viewport>
        </Dialog.Portal>
      </Dialog.Root>

      <AlertDialog.Root open={deletingSlot !== null} onOpenChange={(open) => !open && setDeletingSlot(null)}>
        <AlertDialog.Portal>
          <AlertDialog.Backdrop className="dialog-backdrop" />
          <AlertDialog.Viewport className="dialog-viewport">
            <AlertDialog.Popup className="item-dialog confirmation-dialog">
              <AlertDialog.Title>展示から削除しますか？</AlertDialog.Title>
              <AlertDialog.Description>
                {deletingSlot !== null && slots[deletingSlot]
                  ? `「${slots[deletingSlot].note || slots[deletingSlot].title}」をこの展示から削除します。`
                  : "このURLを展示から削除します。"}
              </AlertDialog.Description>
              <div className="dialog-actions">
                <AlertDialog.Close>キャンセル</AlertDialog.Close>
                <button className="danger-action" type="button" onClick={removeItem}>削除する</button>
              </div>
            </AlertDialog.Popup>
          </AlertDialog.Viewport>
        </AlertDialog.Portal>
      </AlertDialog.Root>
    </main>
  );
}

export default App;
