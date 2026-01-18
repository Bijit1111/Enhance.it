
export interface EnhancementResult {
  originalUrl: string;
  enhancedUrl: string;
  timestamp: number;
}

export enum AppState {
  INITIAL = 'INITIAL',
  SELECTING_KEY = 'SELECTING_KEY',
  UPLOADING = 'UPLOADING',
  PROCESSING = 'PROCESSING',
  RESULT = 'RESULT',
  ERROR = 'ERROR'
}

declare global {
  /**
   * AIStudio interface for API key management.
   */
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }

  interface Window {
    /**
     * The aistudio property is used for API key selection.
     * All declarations must have identical modifiers (readonly) and matching types (AIStudio).
     */
    readonly aistudio: AIStudio;
  }
}
