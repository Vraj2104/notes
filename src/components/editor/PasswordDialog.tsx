import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface PasswordDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "encrypt" | "decrypt";
  onConfirm: (password: string) => void;
}

export const PasswordDialog = ({ open, onOpenChange, mode, onConfirm }: PasswordDialogProps) => {
  const [password, setPassword] = useState("");

  const handleConfirm = () => {
    if (!password) {
      alert("Please enter a password");
      return;
    }
    onConfirm(password);
    setPassword("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{mode === "encrypt" ? "Encrypt Note" : "Decrypt Note"}</DialogTitle>
        </DialogHeader>
        <Input
          type="password"
          placeholder="Enter password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleConfirm()}
        />
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleConfirm}>Confirm</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
