import { useState, useEffect } from "react";

export interface Note {
  id: string;
  title: string;
  content: string;
  pinned: boolean;
  encrypted: boolean;
  encryptedContent: string | null;
  password: string | null;
  createdAt: number;
  updatedAt: number;
  versions: Array<{ title: string; content: string; timestamp: number }>;
  summary: string;
  tags: string[];
  glossary: Array<{ term: string; definition: string }>;
  translation: string;
  translationLang: string;
  grammarIssues: Array<{ text: string; suggestion: string; type: string }>;
}

const STORAGE_KEY = "ai_notes_app_v1";

export const useNotes = () => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [currentNoteId, setCurrentNoteId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const data = JSON.parse(stored);
        if (Array.isArray(data.notes)) {
          setNotes(data.notes);
        }
      } catch (error) {
        console.error("Failed to load notes", error);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ notes }));
  }, [notes]);

  const createNote = () => {
    const id = `note_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
    const newNote: Note = {
      id,
      title: "Untitled Note",
      content: "",
      pinned: false,
      encrypted: false,
      encryptedContent: null,
      password: null,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      versions: [],
      summary: "",
      tags: [],
      glossary: [],
      translation: "",
      translationLang: "es",
      grammarIssues: [],
    };

    setNotes((prev) => [newNote, ...prev]);
    setCurrentNoteId(id);
  };

  const selectNote = (id: string) => {
    setCurrentNoteId(id);
  };

  const updateNote = (id: string, updates: Partial<Note>) => {
    setNotes((prev) =>
      prev.map((note) => {
        if (note.id !== id) return note;

        const shouldCaptureVersion =
          (updates.content && updates.content !== note.content) ||
          (updates.title && updates.title !== note.title);

        const versions = shouldCaptureVersion
          ? [
              ...note.versions,
              {
                title: note.title,
                content: note.content,
                timestamp: note.updatedAt,
              },
            ].slice(-10)
          : note.versions;

        return {
          ...note,
          ...updates,
          versions,
          updatedAt: Date.now(),
        };
      })
    );
  };

  const deleteNote = (id: string) => {
    if (!confirm("Delete this note?")) return;

    setNotes((prev) => prev.filter((n) => n.id !== id));
    if (currentNoteId === id) {
      const remaining = notes.filter((n) => n.id !== id);
      setCurrentNoteId(remaining.length > 0 ? remaining[0].id : null);
    }
  };

  const currentNote = notes.find((n) => n.id === currentNoteId) || null;

  return {
    notes,
    currentNoteId,
    currentNote,
    createNote,
    selectNote,
    updateNote,
    deleteNote,
    searchQuery,
    setSearchQuery,
  };
};
