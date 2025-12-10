import { Dialog, DialogContent, DialogClose } from "~/components/ui/dialog";
import { X } from "lucide-react";
import { Button } from "./button";

interface PDFViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  pdfUrl: string;
  title: string;
}

export function PDFViewerModal({
  isOpen,
  onClose,
  pdfUrl,
  title,
}: PDFViewerModalProps) {
  return (
    <Dialog modal open={isOpen} onOpenChange={onClose}>
      <DialogContent className="min-w-[95vw] w-full h-[95vh] p-0 [&>button]:hidden overflow-hidden">
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-4 border-b">
            <div className="text-lg font-semibold">{title}</div>
            <DialogClose asChild>
              <Button variant="ghost" size="icon">
                <X className="h-4 w-4" />
              </Button>
            </DialogClose>
          </div>
          <div className="flex-1 w-full overflow-hidden">
            <iframe
              src={pdfUrl}
              className="w-full h-full border-none"
              style={{ height: "calc(95vh - 4rem)" }}
              sandbox="allow-same-origin allow-scripts"
              seamless
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
