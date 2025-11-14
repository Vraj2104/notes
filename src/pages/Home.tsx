import { Sidebar } from "@/components/Sidebar";
import { Editor } from "@/components/Editor";
import { AiPanel } from "@/components/AiPanel";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useNotes } from "@/hooks/useNotes";

const Home = () => {
  const {
    notes,
    currentNoteId,
    currentNote,
    createNote,
    selectNote,
    updateNote,
    deleteNote,
    searchQuery,
    setSearchQuery,
  } = useNotes();

  return (
    <div className="min-h-screen bg-[hsl(var(--page-background))] pb-20 flex flex-col">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-2 md:px-8 lg:px-12 pt-12">
        <header className="sticky top-6 z-40">
          <div className="glass flex items-center justify-between gap-4 rounded-2xl px-7 py-6 bg-opacity-90 shadow-lg">
            <div>
              {/* <p className="text-xs font-semibold uppercase tracking-[0.42em] text-muted-foreground/80 mb-1">Uill Aid</p> */}
              <h1 className="font-[650] text-3xl md:text-4xl lg:text-5xl bg-gradient-to-r from-blue-600 via-indigo-400 to-purple-500 bg-clip-text text-transparent drop-shadow mb-0.5">
AI-powered notes              </h1>
              {/* <p className="text-base mt-0.5 text-muted-foreground/90 hidden sm:block">Industry-grade security × fluid AI workflows × slick UI</p> */}
            </div>
            <ThemeToggle />
          </div>
        </header>

        <div className="grid gap-6 pb-12 lg:grid-cols-[325px_1fr_370px] xl:gap-8">
          <div className="order-2 min-h-[420px] lg:order-1">
            {/* Remove glass from outer area, only Sidebar itself has card/border */}
            <Sidebar
              notes={notes}
              currentNoteId={currentNoteId}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              onCreateNote={createNote}
              onSelectNote={selectNote}
            />
          </div>

          <div className="order-1 min-h-[520px] lg:order-2">
            <div className="glass h-full"><Editor
              note={currentNote}
              onUpdate={updateNote}
              onDelete={deleteNote}
            /></div>
          </div>

          <div className="order-3 min-h-[420px]">
            {currentNote && !currentNote.encrypted && (
              <div className="glass h-full border-2 border-[hsl(var(--primary))]">
                <AiPanel note={currentNote} onUpdate={updateNote} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;

