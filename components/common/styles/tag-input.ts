/**
 * Default styling for tag input components
 * Used across the application for consistent tag input appearance
 */
export const defaultTagInputStyles = {
  tagList: {
    container: "gap-1",
  },
  input:
    "rounded-md transition-[color,box-shadow] placeholder:text-muted-foreground/70 focus-visible:border-ring outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
  tag: {
    body: "relative h-7 bg-background border border-input hover:bg-background rounded-md font-medium text-xs ps-2 pe-7",
    closeButton:
      "absolute -inset-y-px -end-px p-0 rounded-s-none rounded-e-md flex size-7 transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] text-muted-foreground/80 hover:text-foreground",
  },
};

/**
 * Form-style tag input with bordered container
 * Makes the tag input look like standard form inputs with tags below
 */
export const formTagInputStyles = {
  container:
    "flex flex-col min-h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2",
  tagList: {
    container: "gap-1 flex flex-wrap mt-2",
  },
  input:
    "w-full bg-transparent outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
  tag: {
    body: "relative h-6 bg-primary text-white border border-primary hover:bg-primary/90 rounded-md font-medium text-xs ps-2 pe-7 inline-flex items-center",
    closeButton:
      "absolute -inset-y-px -end-px p-0 rounded-s-none rounded-e-md flex size-6 items-center justify-center transition-colors outline-none hover:text-white focus:text-white text-white/70",
  },
};
