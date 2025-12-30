
export interface CardData {
  recipientName: string;
  customMessage: string;
  image: string | null;
  year: string;
}

export enum AppState {
  SETUP = 'SETUP',
  PREVIEW = 'PREVIEW'
}
