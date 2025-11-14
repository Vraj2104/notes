import { RefObject, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight } from "lucide-react";

interface RichTextToolbarProps {
  editorRef: RefObject<HTMLDivElement>;
  onUpdate: () => void;
}

type Alignment = "left" | "center" | "right";

const getAlignment = () => {
  // Returns 'left' | 'center' | 'right'
  // You must use queryCommandValue("justifyCenter") etc., which returns "true"/undefined in some browsers
  // We'll detect Center, then Right, else Left
  if (document.queryCommandState("justifyCenter")) return "center" as Alignment;
  if (document.queryCommandState("justifyRight")) return "right" as Alignment;
  return "left" as Alignment;
};

const getFontSize = (editorRef: RefObject<HTMLDivElement>) => {
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0) return "16";
  const anchorNode = selection.anchorNode;
  if (!editorRef.current?.contains(anchorNode)) return "16";
  const element = anchorNode?.nodeType === Node.TEXT_NODE ? anchorNode.parentElement : (anchorNode as HTMLElement | null);
  if (!element) return "16";
  const computedSize = window.getComputedStyle(element).fontSize;
  if (!computedSize) return "16";
  const parsed = Math.round(parseFloat(computedSize));
  if (Number.isNaN(parsed)) return "16";
  return parsed.toString();
};

export const RichTextToolbar = ({ editorRef, onUpdate }: RichTextToolbarProps) => {
  const [bold, setBold] = useState(false);
  const [italic, setItalic] = useState(false);
  const [underline, setUnderline] = useState(false);
  const [alignment, setAlignment] = useState<Alignment>("left");
  const [fontSize, setFontSize] = useState("16");

  // Update toolbar state when selection changes.
  useEffect(() => {
    const updateToolbarState = () => {
      setBold(document.queryCommandState("bold"));
      setItalic(document.queryCommandState("italic"));
      setUnderline(document.queryCommandState("underline"));
      setAlignment(getAlignment());
      setFontSize(getFontSize(editorRef));
    };

    document.addEventListener("selectionchange", updateToolbarState);
    return () => document.removeEventListener("selectionchange", updateToolbarState);
  }, [editorRef]);

  const execCommand = (command: string, value?: string) => {
    document.execCommand(command, false, value);
    editorRef.current?.focus();
    onUpdate();
  };

  const handleFormat = (command: string) => {
    execCommand(command);
    // After formatting, update the toolbar state a bit later
    setTimeout(() => {
      setBold(document.queryCommandState("bold"));
      setItalic(document.queryCommandState("italic"));
      setUnderline(document.queryCommandState("underline"));
    }, 0);
  };

  const handleAlign = (which: Alignment) => {
    if (which === "left") execCommand("justifyLeft");
    else if (which === "center") execCommand("justifyCenter");
    else if (which === "right") execCommand("justifyRight");
    setTimeout(() => {
      setAlignment(getAlignment());
    }, 0);
    onUpdate();
  };

  const changeFontSize = (size: string) => {
    setFontSize(size);
    document.execCommand("fontSize", false, "7");
    const fontElements = editorRef.current?.querySelectorAll('font[size="7"]');
    fontElements?.forEach((el) => {
      el.removeAttribute("size");
      (el as HTMLElement).style.fontSize = `${size}px`;
    });
    onUpdate();
    setTimeout(() => {
      setFontSize(getFontSize(editorRef));
    }, 20);
  };

  return (
    <div className="flex flex-wrap items-center gap-2 p-3 bg-muted rounded-lg border">
      <Button type="button" variant="ghost" size="icon"
        aria-pressed={bold ? "true" : "false"}
        className={bold ? "bg-primary/10 text-primary shadow ring-1 ring-primary/40" : undefined}
        onClick={() => handleFormat("bold")}
      >
        <Bold className="h-4 w-4" />
      </Button>
      <Button type="button" variant="ghost" size="icon"
        aria-pressed={italic ? "true" : "false"}
        className={italic ? "bg-primary/10 text-primary shadow ring-1 ring-primary/40" : undefined}
        onClick={() => handleFormat("italic")}
      >
        <Italic className="h-4 w-4" />
      </Button>
      <Button type="button" variant="ghost" size="icon"
        aria-pressed={underline ? "true" : "false"}
        className={underline ? "bg-primary/10 text-primary shadow ring-1 ring-primary/40" : undefined}
        onClick={() => handleFormat("underline")}
      >
        <Underline className="h-4 w-4" />
      </Button>

      <div className="w-px h-7 bg-border" />

      <Button type="button" variant="ghost" size="icon"
        aria-pressed={alignment === "left" ? "true" : "false"}
        className={alignment === "left" ? "bg-primary/10 text-primary shadow ring-1 ring-primary/40" : undefined}
        onClick={() => handleAlign("left")}
      >
        <AlignLeft className="h-4 w-4" />
      </Button>
      <Button type="button" variant="ghost" size="icon"
        aria-pressed={alignment === "center" ? "true" : "false"}
        className={alignment === "center" ? "bg-primary/10 text-primary shadow ring-1 ring-primary/40" : undefined}
        onClick={() => handleAlign("center")}
      >
        <AlignCenter className="h-4 w-4" />
      </Button>
      <Button type="button" variant="ghost" size="icon"
        aria-pressed={alignment === "right" ? "true" : "false"}
        className={alignment === "right" ? "bg-primary/10 text-primary shadow ring-1 ring-primary/40" : undefined}
        onClick={() => handleAlign("right")}
      >
        <AlignRight className="h-4 w-4" />
      </Button>

      <div className="w-px h-7 bg-border" />

      <Select value={fontSize} onValueChange={changeFontSize}>
        <SelectTrigger className="w-24 h-9">
          <SelectValue placeholder="Font size" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="12">12px</SelectItem>
          <SelectItem value="14">14px</SelectItem>
          <SelectItem value="16">16px</SelectItem>
          <SelectItem value="18">18px</SelectItem>
          <SelectItem value="20">20px</SelectItem>
          <SelectItem value="24">24px</SelectItem>
          <SelectItem value="28">28px</SelectItem>
          <SelectItem value="32">32px</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
};
