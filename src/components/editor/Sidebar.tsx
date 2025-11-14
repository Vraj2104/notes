import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search } from "lucide-react";
import type { Note } from "@/hooks/useNotes";

interface SidebarProps {
  notes: Note[];
  currentNoteId: string | null;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onCreateNote: () => void;
  onSelectNote: (id: string) => void;
}

const stripHtml = (html: string) => {
  const div = document.createElement("div");
  div.innerHTML = html;
  return div.textContent || div.innerText || "";
};

export const Sidebar = ({
  notes,
  currentNoteId,
  searchQuery,
  setSearchQuery,
  onCreateNote,
  onSelectNote,
}: SidebarProps) => {
  const filteredNotes = notes
    .filter((note) => {
      if (!searchQuery) return true;
      const query = searchQuery.toLowerCase();
      return (
        note.title.toLowerCase().includes(query) ||
        (!note.encrypted && stripHtml(note.content).toLowerCase().includes(query))
      );
    })
    .sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      return b.updatedAt - a.updatedAt;
    });

  return (
    <aside className="flex h-full flex-col overflow-hidden rounded-3xl border border-[hsl(var(--surface-border))] bg-[hsl(var(--surface))]/90 shadow-[0_28px_60px_-36px_rgba(15,23,42,0.65)] backdrop-blur">
      <div className="space-y-4 border-b border-[hsl(var(--surface-border))] bg-gradient-to-br from-background/95 via-background/70 to-background/50 p-6">
        <Button
          onClick={onCreateNote}
          className="w-full gap-2 rounded-2xl bg-gradient-to-r from-primary to-purple-600 text-primary-foreground shadow-[0_18px_38px_-22px_rgba(59,130,246,0.75)] transition hover:opacity-95"
        >
          <Plus className="h-4 w-4" />
          New note
        </Button>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/70" />
          <Input
            type="text"
            placeholder="Search notes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="rounded-2xl border-border/70 bg-background/80 pl-10 shadow-inner"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-2 py-3">
        {filteredNotes.length === 0 ? (
          <div className="mx-3 mt-6 rounded-2xl border border-dashed border-border/60 bg-background/60 p-6 text-center text-sm text-muted-foreground">
            No notes yet — create your first thought.
          </div>
        ) : (
          filteredNotes.map((note) => (
            <button
              key={note.id}
              onClick={() => onSelectNote(note.id)}
              className={`flex w-full flex-col gap-2 rounded-2xl border border-transparent px-4 py-3 text-left transition-all ${
                note.id === currentNoteId
                  ? "border-primary/30 bg-primary/5 shadow-[0_18px_36px_-28px_rgba(37,99,235,0.75)]"
                  : "hover:border-border/80 hover:bg-background/70"
              }`}
            >
              <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                {note.pinned && <span aria-hidden>📌</span>}
                {note.encrypted && <span aria-hidden>🔒</span>}
                <span className="truncate">{note.title || "Untitled"}</span>
              </div>
              <p className="line-clamp-2 text-sm text-muted-foreground">
                {note.encrypted ? "Encrypted content" : stripHtml(note.content).slice(0, 120)}
              </p>
              <p className="text-xs text-muted-foreground/80">
                {new Date(note.updatedAt).toLocaleString()}
              </p>
            </button>
          ))
        )}
      </div>
    </aside>
  );
};
