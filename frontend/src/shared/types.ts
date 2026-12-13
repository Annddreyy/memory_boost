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

export interface Profile extends Partial<Settings> {
  name: string;
  email?: string;
  history: Session[];
  games: Game[];
}
