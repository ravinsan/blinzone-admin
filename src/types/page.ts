export interface Page {
  id: number;
  title: string;
  slug: string;
  image: string | null;
  description: string;
  short_description: string;
  long_description: string;
  status: "Active" | "Inactive";
  created_at?: string | null;
}

export interface PageFormValues {
  title: string;
  slug: string;
  description: string;
  short_description: string;
  long_description: string;
}
