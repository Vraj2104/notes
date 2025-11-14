import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Pin, Lock, Unlock, Trash2 } from "lucide-react";
import { RichTextToolbar } from "./RichTextToolbar";
import type { Note } from "@/hooks/useNotes";
import { PasswordDialog } from "./PasswordDialog";
import { encryptText, decryptText } from "@/lib/encryption";

const DECORATION_CLASS = "note-decoration";
const GLOSSARY_CLASS = "glossary-term";
const GRAMMAR_CLASS = "grammar-issue";

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const removeDecorations = (html: string) => {
  const wrapper = document.createElement("div");
  wrapper.innerHTML = html;
  wrapper.querySelectorAll(`.${DECORATION_CLASS}`).forEach((el) => {
    while (el.firstChild) {
      el.parentNode?.insertBefore(el.firstChild, el);
    }
    el.remove();
  });
  return wrapper.innerHTML;
};

const wrapMatchesInNode = (
  node: Text,
  regex: RegExp,
  createSpan: (matchText: string) => HTMLElement,
) => {
  const text = node.textContent ?? "";
  regex.lastIndex = 0;

  const matches = [...text.matchAll(regex)];
  if (matches.length === 0) return;

  const fragment = document.createDocumentFragment();
  let lastIndex = 0;

  matches.forEach((match) => {
    const matchText = match[0];
    const index = match.index ?? 0;

    if (index > lastIndex) {
      fragment.append(text.slice(lastIndex, index));
    }

    const span = createSpan(matchText);
    span.textContent = matchText;
    fragment.append(span);

    lastIndex = index + matchText.length;
  });

  if (lastIndex < text.length) {
    fragment.append(text.slice(lastIndex));
  }

  node.replaceWith(fragment);
};

const highlightGlossaryTerms = (root: HTMLElement, glossary: Note["glossary"]) => {
  glossary.forEach((item) => {
    if (!item.term.trim()) return;
    const regex = new RegExp(`\\b${escapeRegExp(item.term)}\\b`, "gi");

    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes: Text[] = [];
    while (walker.nextNode()) {
      const current = walker.currentNode;
      if (current.nodeType === Node.TEXT_NODE) {
        nodes.push(current as Text);
      }
    }

    nodes.forEach((node) => {
      wrapMatchesInNode(node, regex, () => {
        const span = document.createElement("span");
        span.classList.add(DECORATION_CLASS, GLOSSARY_CLASS);
        span.dataset.definition = item.definition;
        span.setAttribute("role", "tooltip");
        return span;
      });
    });
  });
};

const highlightGrammarIssues = (root: HTMLElement, issues: Note["grammarIssues"]) => {
  issues.forEach((issue) => {
    if (!issue.text.trim()) return;
    const regex = new RegExp(escapeRegExp(issue.text), "gi");

    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes: Text[] = [];
    while (walker.nextNode()) {
      const current = walker.currentNode;
      if (current.nodeType === Node.TEXT_NODE) {
        nodes.push(current as Text);
      }
    }

    nodes.forEach((node) => {
      wrapMatchesInNode(node, regex, () => {
        const span = document.createElement("span");
        span.classList.add(DECORATION_CLASS, GRAMMAR_CLASS);
        const description =
          issue.suggestion && issue.type
            ? `${issue.suggestion} (${issue.type})`
            : issue.suggestion || issue.type || "Possible issue";
        span.dataset.suggestion = description;
        span.setAttribute("role", "tooltip");
        return span;
      });
    });
  });
};

const decorateContent = (
  html: string,
  glossary: Note["glossary"],
  issues: Note["grammarIssues"],
) => {
  const wrapper = document.createElement("div");
  wrapper.innerHTML = html;

  if (glossary.length > 0) {
    highlightGlossaryTerms(wrapper, glossary);
  }

  if (issues.length > 0) {
    highlightGrammarIssues(wrapper, issues);
  }

  return wrapper.innerHTML;
};

interface EditorAreaProps {
  note: Note | null;
  onUpdate: (id: string, updates: Partial<Note>) => void;
  onDelete: (id: string) => void;
}

export const EditorArea = ({ note, onUpdate, onDelete }: EditorAreaProps) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [passwordMode, setPasswordMode] = useState<"encrypt" | "decrypt">("encrypt");

  const noteId = note?.id ?? null;
  const noteContent = note?.content ?? "";
  const noteEncrypted = note?.encrypted ?? false;
  const glossaryKey = JSON.stringify(note?.glossary ?? []);
  const grammarKey = JSON.stringify(note?.grammarIssues ?? []);

  useEffect(() => {
    if (noteId === null || noteEncrypted || !editorRef.current) return;
    const decorated = decorateContent(noteContent, note?.glossary ?? [], note?.grammarIssues ?? []);
    if (editorRef.current.innerHTML !== decorated) {
      editorRef.current.innerHTML = decorated;
    }
  }, [noteId, noteEncrypted, noteContent, glossaryKey, grammarKey, note]);

  if (!note) {
    return (
      <main className="flex items-center justify-center">
        <div className="text-center text-muted-foreground">
          <div className="text-6xl mb-4">📝</div>
          <p>Select a note or create a new one</p>
        </div>
      </main>
    );
  }

  const handleContentChange = () => {
    if (editorRef.current && note && !note.encrypted) {
      const sanitized = removeDecorations(editorRef.current.innerHTML);
      if (sanitized !== note.content) {
        onUpdate(note.id, { content: sanitized });
      }
    }
  };

  const handleEncryptClick = () => {
    setPasswordMode(note.encrypted ? "decrypt" : "encrypt");
    setShowPasswordDialog(true);
  };

  const handlePasswordConfirm = (password: string) => {
    if (passwordMode === "encrypt") {
      const encrypted = encryptText(note.content, password);
      onUpdate(note.id, {
        encrypted: true,
        encryptedContent: encrypted,
        password,
        content: "",
      });
    } else {
      const decrypted = decryptText(note.encryptedContent || "", password);
      if (decrypted === null) {
        alert("Incorrect password");
        return;
      }
      onUpdate(note.id, {
        encrypted: false,
        encryptedContent: null,
        content: decrypted,
      });
    }
    setShowPasswordDialog(false);
  };

  return (
    <main className="flex flex-col p-6 gap-4.5 overflow-y-auto">
      <div className="flex items-center gap-4">
        <Input
          type="text"
          value={note.title}
          onChange={(e) => onUpdate(note.id, { title: e.target.value })}
          className="flex-1 text-2xl font-bold border-0 border-b-2 rounded-none px-2.5 focus-visible:ring-0 focus-visible:border-primary"
          placeholder="Note title..."
        />
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onUpdate(note.id, { pinned: !note.pinned })}
            title="Pin note"
          >
            <Pin className={note.pinned ? "fill-current" : ""} />
          </Button>
          <Button variant="ghost" size="icon" onClick={handleEncryptClick} title="Encrypt/Decrypt">
            {note.encrypted ? <Lock /> : <Unlock />}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onDelete(note.id)}
            className="text-destructive hover:text-destructive"
            title="Delete note"
          >
            <Trash2 />
          </Button>
        </div>
      </div>

      {note.encrypted ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-3 bg-muted/30 rounded-lg border-2 border-dashed">
          <div className="text-5xl">🔐</div>
          <p className="text-muted-foreground">This note is encrypted</p>
          <Button onClick={() => handleEncryptClick()}>Unlock Note</Button>
        </div>
      ) : (
        <>
          <RichTextToolbar editorRef={editorRef} onUpdate={handleContentChange} />

          <div
            ref={editorRef}
            contentEditable
            onInput={handleContentChange}
            onBlur={handleContentChange}
            className="flex-1 min-h-[320px] bg-background rounded-lg border p-5 focus:outline-none focus:ring-2 focus:ring-primary/25 leading-relaxed"
            style={{ fontSize: "16px" }}
          />
        </>
      )}

      <PasswordDialog
        open={showPasswordDialog}
        onOpenChange={setShowPasswordDialog}
        mode={passwordMode}
        onConfirm={handlePasswordConfirm}
      />
    </main>
  );
};
