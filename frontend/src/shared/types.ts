export interface Game {
  id: number;
  title: string;
  category: string;
  description: string;
  level: number;
}

export interface Result {
  startedAt?: number;
  game: number;
  level: number;
  accuracy: number;
  seconds: number;
  errors: number;
}

export interface Session extends Result {
  id: string | number;
  date: number;
}

export interface Settings {
  name: string;
  dark: boolean;
  notify: boolean;
}

export interface Credentials {
  name: string;
  email: string;
  password: string;
}

export interface Badge {
  title: string;
  description: string;
  category: string;
  date: number | null;
}

export interface Profile extends Partial<Settings> {
  name: string;
  email?: string;
  history: Session[];
  badges: Badge[];
  games: Game[];
}
