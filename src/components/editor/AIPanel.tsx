import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import type { Note } from "@/hooks/useNotes";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface AIPanelProps {
  note: Note;
  onUpdate: (id: string, updates: Partial<Note>) => void;
}

const stripHtml = (html: string) => {
  const div = document.createElement("div");
  div.innerHTML = html;
  return div.textContent || div.innerText || "";
};

export const AIPanel = ({ note, onUpdate }: AIPanelProps) => {
  const [loading, setLoading] = useState(false);
  const [showTranslate, setShowTranslate] = useState(false);
  const [targetLang, setTargetLang] = useState("es");
  const { toast } = useToast();

  const callAI = async (action: string, language?: string) => {
    const text = stripHtml(note.content).trim();
    if (!text) {
      toast({ title: "Note is empty", variant: "destructive" });
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("ai-text-assistant", {
        body: { action, text, language },
      });

      if (error) throw error;

      if (data.error) {
        toast({ title: "AI Error", description: data.error, variant: "destructive" });
        return;
      }

      const result = data.result;

      switch (action) {
        case "summarize":
          onUpdate(note.id, { summary: result });
          toast({ title: "Summary generated!" });
          break;
        case "tags":
          try {
            const tags = JSON.parse(result.replace(/```json|```/g, "").trim());
            onUpdate(note.id, { tags: Array.isArray(tags) ? tags : [] });
            toast({ title: "Tags generated!" });
          } catch {
            toast({ title: "Failed to parse tags", variant: "destructive" });
          }
          break;
        case "glossary":
          try {
            const glossary = JSON.parse(result.replace(/```json|```/g, "").trim());
            onUpdate(note.id, { glossary: Array.isArray(glossary) ? glossary : [] });
            toast({ title: "Glossary generated!" });
          } catch {
            toast({ title: "Failed to parse glossary", variant: "destructive" });
          }
          break;
        case "translate":
          onUpdate(note.id, { translation: result, translationLang: language || "es" });
          toast({ title: "Translation completed!" });
          break;
        case "grammar":
          try {
            const issues = JSON.parse(result.replace(/```json|```/g, "").trim());
            onUpdate(note.id, { grammarIssues: Array.isArray(issues) ? issues : [] });
            toast({
              title: issues.length === 0 ? "No grammar issues found!" : `Found ${issues.length} issue(s)`,
            });
          } catch {
            toast({ title: "Failed to parse grammar results", variant: "destructive" });
          }
          break;
      }
    } catch (error: unknown) {
      console.error("AI call failed:", error);
      const description = error instanceof Error ? error.message : "Unexpected error";
      toast({ title: "Failed to process", description, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <aside className="bg-background border-l p-5.5 flex flex-col gap-4.5 overflow-y-auto">
      <div>
        <h2 className="text-xl font-bold mb-3">AI Features</h2>
        <p className="text-sm text-muted-foreground">Generate summaries, tags, translations, and more.</p>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <Button onClick={() => callAI("summarize")} disabled={loading} variant="secondary">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Summarize"}
        </Button>
        <Button onClick={() => callAI("tags")} disabled={loading} variant="secondary">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Suggest Tags"}
        </Button>
        <Button onClick={() => callAI("glossary")} disabled={loading} variant="secondary">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Glossary"}
        </Button>
        <Button onClick={() => setShowTranslate(!showTranslate)} disabled={loading} variant="secondary">
          Translate
        </Button>
        <Button onClick={() => callAI("grammar")} disabled={loading} variant="secondary" className="col-span-2">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Check Grammar"}
        </Button>
      </div>

      {showTranslate && (
        <div className="bg-muted/30 rounded-lg border p-3.5 space-y-2.5">
          <div className="flex gap-2.5">
            <Select value={targetLang} onValueChange={setTargetLang}>
              <SelectTrigger className="flex-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="es">Spanish</SelectItem>
                <SelectItem value="fr">French</SelectItem>
                <SelectItem value="de">German</SelectItem>
                <SelectItem value="it">Italian</SelectItem>
                <SelectItem value="pt">Portuguese</SelectItem>
                <SelectItem value="ja">Japanese</SelectItem>
                <SelectItem value="zh">Chinese</SelectItem>
                <SelectItem value="ar">Arabic</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={() => callAI("translate", targetLang)} disabled={loading}>
              Translate
            </Button>
          </div>
          {note.translation && (
            <div className="bg-background rounded border p-3 text-sm">
              {note.translation}
            </div>
          )}
        </div>
      )}

      {note.summary && (
        <div className="bg-muted/30 rounded-lg border p-3.5">
          <h3 className="font-semibold mb-2">Summary</h3>
          <p className="text-sm">{note.summary}</p>
        </div>
      )}

      {note.tags.length > 0 && (
        <div className="bg-muted/30 rounded-lg border p-3.5">
          <h3 className="font-semibold mb-2">Tags</h3>
          <div className="flex flex-wrap gap-2">
            {note.tags.map((tag, i) => (
              <span key={i} className="px-2.5 py-1 bg-primary/10 text-primary rounded-full text-xs font-medium">
                #{tag}
              </span>
            ))}
          </div>
        </div>
      )}

      {note.glossary.length > 0 && (
        <div className="bg-muted/30 rounded-lg border p-3.5">
          <h3 className="font-semibold mb-2">Key Terms</h3>
          <div className="space-y-2">
            {note.glossary.map((item, i) => (
              <div key={i} className="text-sm">
                <strong className="text-primary">{item.term}:</strong> {item.definition}
              </div>
            ))}
          </div>
        </div>
      )}

      {note.grammarIssues.length > 0 && (
        <div className="bg-destructive/10 rounded-lg border border-destructive/20 p-3.5">
          <h3 className="font-semibold mb-2 text-destructive">Grammar Issues</h3>
          <ul className="space-y-1.5">
            {note.grammarIssues.map((issue, i) => (
              <li key={i} className="text-sm">
                <strong>{issue.text}</strong> → {issue.suggestion} <span className="text-muted-foreground">({issue.type})</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </aside>
  );
};
