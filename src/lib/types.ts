export type Profile = {
  id: string;
  username: string;
  display_name: string;
  bio: string;
  avatar_url: string | null;
};

export type PublicLink = { id: string; title: string };

export type ManagedLink = {
  id: string;
  title: string;
  url: string;
  is_visible: boolean;
  clicks: number;
};

export type FormState = {
  error?: string;
  message?: string;
  values?: Record<string, string>;
};
