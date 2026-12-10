export type Job = {
  id: number;
  by?: string;
  time: number;
  title: string;
  url?: string;
  deleted?: boolean;
  dead?: boolean;
};
