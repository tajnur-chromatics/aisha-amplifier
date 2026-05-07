import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function BrandsErrorSection() {
  return (
    <div className="p-4">
      <Alert variant="destructive">
        <AlertCircle className="h-5 w-5" />
        <AlertDescription className="text-sm">
          Failed to load brands. Please try again later.
        </AlertDescription>
      </Alert>
    </div>
  );
}
