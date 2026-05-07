"use client";

import { useVirtualizer } from "@tanstack/react-virtual";
import { Clock, Filter } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { DotNetStackTrace } from "@/components/common/dotnet-stack-trace";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { isDotNetStackTrace } from "@/lib/dotnet-stack-trace-parser";
import { cn } from "@/lib/utils";

interface ParsedLogLine {
  raw: string;
  timestamp: string;
  time: string;
  level: "INF" | "WRN" | "ERR" | "DEFAULT";
  message: string;
  context?: string;
  continuationLines?: string[]; // Multi-line content (stack traces, etc.)
}

interface LogViewerProps {
  content: string;
  className?: string;
}

function extractServerTime(timestamp: string): string {
  const timeMatch = timestamp.match(/(\d{2}:\d{2}:\d{2}\.\d+)/);
  return timeMatch ? timeMatch[1] : "";
}

function convertToLocalTime(timestamp: string): string {
  if (!timestamp) return "";

  const parts = timestamp.match(/(\d{4}-\d{2}-\d{2})\s+(\d{2}:\d{2}:\d{2}\.\d+)\s+([+-]\d{2}:\d{2})/);
  if (!parts) return "";

  const [, date, time, timezone] = parts;
  const isoString = `${date}T${time}${timezone}`;
  const dateObj = new Date(isoString);

  const hours = dateObj.getHours().toString().padStart(2, "0");
  const minutes = dateObj.getMinutes().toString().padStart(2, "0");
  const seconds = dateObj.getSeconds().toString().padStart(2, "0");
  const milliseconds = dateObj.getMilliseconds().toString().padStart(3, "0");

  return `${hours}:${minutes}:${seconds}.${milliseconds}`;
}

const levelColors: Record<ParsedLogLine["level"], string> = {
  ERR: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  WRN: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
  INF: "bg-gray-100 text-gray-700 dark:bg-transparent dark:text-gray-300",
  DEFAULT: "bg-transparent text-foreground",
};

function ContinuationLines({ lines }: { lines: string[] }) {
  const text = lines.join("\n");
  if (isDotNetStackTrace(text)) {
    return <DotNetStackTrace stackTrace={text} className="mt-1" />;
  }
  return (
    <div className="space-y-0.5">
      {lines.map((line, idx) => (
        <div key={idx} className="text-muted-foreground text-[11px] pl-2 border-l-2 border-muted break-words">
          {line}
        </div>
      ))}
    </div>
  );
}

export function LogViewer({ content, className }: LogViewerProps) {
  const [useLocalTime, setUseLocalTime] = useState(false);
  const [selectedLevels, setSelectedLevels] = useState<Set<string>>(new Set(["DEFAULT"]));
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [viewMode, setViewMode] = useState<"table" | "raw">("table");

  const parsedLines = useMemo(() => {
    const lines = content.split("\n");
    const parsed: ParsedLogLine[] = [];
    let currentLog: ParsedLogLine | null = null;

    for (const line of lines) {
      if (!line.trim()) continue;

      const timestampMatch = line.match(/(\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}\.\d+\s+[+-]\d{2}:\d{2})/);

      if (timestampMatch) {
        // New log entry
        if (currentLog) {
          parsed.push(currentLog);
        }

        const timestamp = timestampMatch[1];
        const levelMatch = line.match(/\[(INF|WRN|ERR)\]/);
        const level = levelMatch ? (levelMatch[1] as "INF" | "WRN" | "ERR") : "DEFAULT";

        const contextMatch = line.match(/\] \[([^\]]+)\]/);
        const context = contextMatch ? contextMatch[1] : undefined;

        let message = line.slice(timestampMatch.index! + timestampMatch[0].length).trim();
        if (levelMatch) {
          message = message.slice(message.indexOf("]") + 1).trim();
        }
        if (contextMatch) {
          message = message.slice(message.indexOf("]") + 1).trim();
        }

        currentLog = {
          raw: line,
          timestamp,
          time: "",
          level,
          message,
          context,
          continuationLines: [],
        };
      } else if (currentLog) {
        // Continuation line (part of previous log entry)
        currentLog.continuationLines!.push(line);
      }
    }

    if (currentLog) {
      parsed.push(currentLog);
    }

    return parsed;
  }, [content]);

  const filteredLines = useMemo(() => {
    return parsedLines
      .map((line) => ({
        ...line,
        time: useLocalTime ? convertToLocalTime(line.timestamp) : extractServerTime(line.timestamp),
      }))
      .filter((line) => {
        // First apply search filter (AND operation)
        if (debouncedSearch) {
          const searchLower = debouncedSearch.toLowerCase();
          const inMessage = line.message.toLowerCase().includes(searchLower);
          const inContinuation = line.continuationLines?.some((l) => l.toLowerCase().includes(searchLower));
          if (!inMessage && !inContinuation) {
            return false;
          }
        }

        // Then apply level filter
        // If DEFAULT is selected, show all logs (ALL mode)
        if (selectedLevels.has("DEFAULT")) {
          return true;
        }

        // Otherwise, filter by selected levels
        if (!selectedLevels.has(line.level)) {
          return false;
        }

        return true;
      });
  }, [parsedLines, useLocalTime, selectedLevels, debouncedSearch]);

  const parentRef = useRef<HTMLDivElement>(null);

  const virtualizer = useVirtualizer({
    count: filteredLines.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => {
      // Estimate larger size for entries with continuation lines
      return 40;
    },
    overscan: 5,
  });

  const toggleLevel = (level: string) => {
    const newLevels = new Set(selectedLevels);

    if (level === "DEFAULT") {
      // Toggling ALL - clear everything and select only DEFAULT (which means show all)
      if (newLevels.has("DEFAULT")) {
        newLevels.clear();
      } else {
        newLevels.clear();
        newLevels.add("DEFAULT");
      }
    } else {
      // Toggling specific level
      if (newLevels.has("DEFAULT")) {
        // If ALL was selected, remove it and add the specific level
        newLevels.delete("DEFAULT");
      }

      if (newLevels.has(level)) {
        newLevels.delete(level);
      } else {
        newLevels.add(level);
      }
    }

    setSelectedLevels(newLevels);
  };

  const resetFilters = () => {
    setSelectedLevels(new Set(["DEFAULT"]));
    setSearchQuery("");
    setDebouncedSearch("");
  };

  const serverTimezone = useMemo(() => {
    if (parsedLines.length === 0) return "";
    const match = parsedLines[0].timestamp.match(/([+-]\d{2}:\d{2})$/);
    return match ? match[1] : "";
  }, [parsedLines]);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const localTimezone = useMemo(() => {
    const offset = -new Date().getTimezoneOffset() / 60;
    const sign = offset >= 0 ? "+" : "-";
    return `UTC${sign}${Math.abs(offset)}`;
  }, []);

  return (
    <div className={cn("space-y-3", className)}>
      {/* Filter Controls */}
      <div className="space-y-3 p-3 bg-muted/30 rounded-md">
        {/* View Mode & Timezone Toggle */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span className="text-xs font-medium">View in Server Time ({serverTimezone})</span>
            <Switch checked={useLocalTime} onCheckedChange={setUseLocalTime} />
            <span className="text-xs font-medium">View in Local Time ({localTimezone})</span>
          </div>

          <div className="ml-auto flex items-center gap-1 bg-muted rounded-md p-0.5">
            <button
              onClick={() => setViewMode("table")}
              className={cn(
                "text-xs px-3 py-1 rounded transition-colors cursor-pointer",
                viewMode === "table" ? "bg-primary text-white" : "text-muted-foreground hover:text-foreground",
              )}
            >
              Table
            </button>
            <button
              onClick={() => setViewMode("raw")}
              className={cn(
                "text-xs px-3 py-1 rounded transition-colors cursor-pointer",
                viewMode === "raw" ? "bg-primary text-white" : "text-muted-foreground hover:text-foreground",
              )}
            >
              Raw
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="flex items-center gap-2">
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search logs..."
            className="h-8 text-xs"
          />
        </div>

        {/* Level Filters */}
        <div className="flex items-center gap-3">
          <Filter className="h-3 w-3 text-muted-foreground" />
          <div className="flex items-center gap-2">
            {["ERR", "WRN", "INF", "ALL"].map((level) => {
              const isAll = level === "ALL";
              const isChecked = isAll ? selectedLevels.has("DEFAULT") : selectedLevels.has(level);
              const badgeLevel = isAll ? "DEFAULT" : level;

              return (
                <div key={level} className="flex items-center gap-1">
                  <Checkbox
                    id={`level-${level}`}
                    checked={isChecked}
                    onCheckedChange={() => toggleLevel(isAll ? "DEFAULT" : level)}
                  />
                  <label htmlFor={`level-${level}`} className="text-xs cursor-pointer">
                    <Badge
                      variant="outline"
                      className={cn("text-xs", levelColors[badgeLevel as keyof typeof levelColors])}
                    >
                      {isAll ? "ALL" : level}
                    </Badge>
                  </label>
                </div>
              );
            })}
          </div>
          <div className="ml-auto">
            <button
              onClick={resetFilters}
              className="text-xs text-muted-foreground hover:text-foreground cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="text-xs text-muted-foreground">
          Showing {filteredLines.length} of {parsedLines.length} entries
          {selectedLevels.size > 0 && (
            <span className="ml-2">
              (ERR: {parsedLines.filter((l) => l.level === "ERR").length}, WRN:{" "}
              {parsedLines.filter((l) => l.level === "WRN").length}, INF:{" "}
              {parsedLines.filter((l) => l.level === "INF").length})
            </span>
          )}
        </div>
      </div>

      {/* Table Header - Only show in table mode */}
      {viewMode === "table" && (
        <div className="grid grid-cols-[100px_60px_160px_1fr] gap-2 px-3 py-2 bg-muted font-medium text-xs rounded-t-md">
          <div className="min-w-0">Time</div>
          <div className="text-center min-w-0">Level</div>
          <div className="min-w-0">Context</div>
          <div className="min-w-0">Message</div>
        </div>
      )}

      {/* Virtualized Table Body */}
      <div
        ref={parentRef}
        className="h-96 overflow-y-auto overflow-x-hidden bg-muted/50 rounded-b-md font-mono text-xs border border-t-0 border-muted"
        data-testid="log-viewer"
      >
        <div
          style={{
            height: `${virtualizer.getTotalSize()}px`,
            width: "100%",
            position: "relative",
          }}
        >
          {virtualizer.getVirtualItems().map((virtualRow) => {
            const line = filteredLines[virtualRow.index];
            const hasContinuation = line.continuationLines && line.continuationLines.length > 0;

            if (viewMode === "raw") {
              return (
                <div
                  key={virtualRow.index}
                  data-index={virtualRow.index}
                  ref={virtualizer.measureElement}
                  className="absolute left-0 w-full px-3 py-1 whitespace-pre-wrap break-words font-mono text-xs hover:bg-muted/50"
                  style={{
                    transform: `translateY(${virtualRow.start}px)`,
                  }}
                >
                  <div className={cn("mb-1", levelColors[line.level])}>{line.raw}</div>
                  {hasContinuation &&
                    line.continuationLines!.map((contLine, idx) => (
                      <div key={idx} className="text-muted-foreground pl-4">
                        {contLine}
                      </div>
                    ))}
                </div>
              );
            }

            const displayLevel = line.level === "DEFAULT" ? "ALL" : line.level;

            return (
              <div
                key={virtualRow.index}
                data-index={virtualRow.index}
                ref={virtualizer.measureElement}
                className="absolute left-0 w-full grid grid-cols-[100px_60px_160px_1fr] gap-2 px-3 py-1.5 whitespace-pre-wrap break-words hover:bg-muted/50"
                style={{
                  transform: `translateY(${virtualRow.start}px)`,
                }}
              >
                <div className="text-muted-foreground min-w-0">{line.time}</div>
                <div className="flex justify-center min-w-0">
                  <Badge variant="outline" className={cn("text-xs", levelColors[line.level])}>
                    {displayLevel}
                  </Badge>
                </div>
                <div className="text-muted-foreground truncate min-w-0">{line.context || "-"}</div>
                <div className="min-w-0 overflow-hidden">
                  <div className="break-words">{line.message}</div>
                  {hasContinuation && line.continuationLines && (
                    <div className="mt-1">
                      <ContinuationLines lines={line.continuationLines} />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
