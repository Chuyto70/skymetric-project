import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Loader2, X } from "lucide-react";
import { revertState } from "@/lib/order-state.actions";
import { toast } from "sonner";

interface RevertDialogProps {
  orderId: string;
  trigger: React.ReactNode;
}

export function RevertDialog({ orderId, trigger }: RevertDialogProps) {
  const [open, setOpen] = useState(false);
  const [revertReason, setRevertReason] = useState('');
  const [reverting, setReverting] = useState(false);

  const handleRevertState = async () => {
    if (!revertReason.trim() || revertReason.trim().length < 5) {
      toast.error('La razón debe tener al menos 5 caracteres');
      return;
    }

    setReverting(true);
    try {
      const result = await revertState(orderId, revertReason.trim());
      if (result.ok) {
        toast.success('Estado revertido exitosamente');
        setOpen(false);
        setRevertReason('');
        setTimeout(() => window.location.reload(), 1000);
      } else {
        toast.error(result.error || 'Error al revertir el estado');
      }
    } catch (error) {
      console.log(error);
      toast.error('Error inesperado al revertir el estado');
    } finally {
      setReverting(false);
    }
  };

  const handleClose = () => {
    setOpen(false);
    setRevertReason('');
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Revertir Estado de la Orden</DialogTitle>
          <DialogDescription>
            ¿Estás seguro de que quieres revertir el estado de esta orden? Esta acción no se puede deshacer.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="reason">Razón para revertir</Label>
            <Textarea
              id="reason"
              placeholder="Ingresa la razón por la cual quieres revertir el estado (mínimo 5 caracteres)..."
              value={revertReason}
              onChange={(e) => setRevertReason(e.target.value)}
              rows={3}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>
            Cancelar
          </Button>
          <Button
            onClick={handleRevertState}
            disabled={reverting || revertReason.trim().length < 5}
            className="bg-red-600 hover:bg-red-700 text-white"
          >
            {reverting ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <X className="mr-2 h-4 w-4" />
            )}
            Revertir Estado
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}