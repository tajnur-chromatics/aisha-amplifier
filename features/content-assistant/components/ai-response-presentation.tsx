interface AIResponsePresentationProps {
  content: string;
  timestamp: string;
}

export default function AIResponsePresentation({
  content,
  timestamp,
}: AIResponsePresentationProps) {
  return (
    <div className="flex justify-start">
      <div className="max-w-[80%]">
        <div className="bg-muted rounded-2xl px-4 py-3">
          <p className="text-sm whitespace-pre-wrap">{content}</p>
        </div>
        <p className="text-xs text-muted-foreground mt-1">{timestamp}</p>
      </div>
    </div>
  );
}
