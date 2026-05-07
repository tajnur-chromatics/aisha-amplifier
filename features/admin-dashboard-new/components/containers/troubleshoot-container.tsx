"use client";
import { format } from "date-fns";
import { AlertCircle, CheckCircle2, Download, Eye, FileText } from "lucide-react";
import { useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DatePicker } from "@/components/ui/date-picker";
import { LogViewer } from "@/features/admin-dashboard-new/components/ui/log-viewer";
import { useDownloadLog } from "@/features/admin-dashboard-new/hooks/use-download-log";
import { useViewLog } from "@/features/admin-dashboard-new/hooks/use-view-log";

export function TroubleshootContainer() {
  const [targetDate, setTargetDate] = useState<Date>(() => new Date());
  const [showLogs, setShowLogs] = useState(false);
  const { download, isLoading: isDownloading, error: downloadError } = useDownloadLog();
  const { viewLog, data: logContent, isLoading: isViewing, error: viewError, isSuccess } = useViewLog();
  const [errorMessage, setErrorMessage] = useState("");

  // Disable future dates
  const isFutureDate = (date: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const checkDate = new Date(date);
    checkDate.setHours(0, 0, 0, 0);
    return checkDate > today;
  };

  const handleDateChange = (date?: Date) => {
    if (!date) return;

    // Prevent future dates
    if (isFutureDate(date)) {
      setErrorMessage("Future dates are not available for log retrieval.");
      setShowLogs(false);
      return;
    }

    setTargetDate(date);
    setErrorMessage("");
    setShowLogs(false);
  };

  const handleDownload = async () => {
    if (!targetDate || isFutureDate(targetDate)) return;
    try {
      await download(targetDate);
    } catch {
      // Error is handled by the hook
    }
  };

  const handleViewLogs = async () => {
    if (!targetDate || isFutureDate(targetDate)) return;
    try {
      await viewLog(targetDate);
      setShowLogs(true);
      setErrorMessage("");
    } catch {
      // Check if it's a 404 or similar error indicating no logs
      setErrorMessage("No logs available for the selected date. Please choose a different date.");
    }
  };

  const handleCloseLogs = () => {
    setShowLogs(false);
  };

  return (
    <div className="container mx-auto px-2 sm:px-4 py-4 sm:py-6 space-y-6 sm:space-y-8 overflow-hidden">
      <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Troubleshoot Issues</h2>

      {/* System Logs Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg font-semibold">
            <FileText className="h-5 w-5" />
            System Logs
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            System logs are stored in <code className="text-xs bg-muted px-1.5 py-0.5 rounded">UTC+00</code> timezone.
            <br />
            Current UTC date:{" "}
            <code className="text-xs bg-muted px-1.5 py-0.5 rounded">
              {format(new Date().toUTCString(), "yyyy-MM-dd")}
            </code>
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <DatePicker value={targetDate} onChange={handleDateChange} disabled={isFutureDate} className="max-w-45" />
            </div>
            <div className="flex gap-2">
              <Button
                onClick={handleViewLogs}
                disabled={isViewing || !targetDate || isFutureDate(targetDate)}
                variant="outline"
              >
                <Eye className="h-4 w-4" />
                {isViewing ? "Loading..." : "View Logs"}
              </Button>
              <Button onClick={handleDownload} disabled={isDownloading || !targetDate || isFutureDate(targetDate)}>
                <Download className="h-4 w-4" />
                {isDownloading ? "Downloading..." : "Download Log"}
              </Button>
            </div>
          </div>

          {/* Status Messages */}
          {errorMessage && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{errorMessage}</AlertDescription>
            </Alert>
          )}

          {downloadError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>Failed to download log. Please try again.</AlertDescription>
            </Alert>
          )}

          {viewError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>Failed to load logs. Please try again.</AlertDescription>
            </Alert>
          )}

          {/* Inline Log Viewer */}
          {showLogs && isSuccess && logContent && (
            <Card className="mt-4 px-0">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base font-semibold flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                    System Logs for {format(targetDate, "MMM dd, yyyy")}
                  </CardTitle>
                  <Button variant="ghost" size="sm" onClick={handleCloseLogs}>
                    Close
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="px-0">
                <LogViewer content={logContent} />
              </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
