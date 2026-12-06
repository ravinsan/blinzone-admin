import PageForm from "./Form";
import type { PageFormValues } from "@/types/page";

const initialValues: PageFormValues = {
  title: "",
  slug: "",
  description: "",
  short_description: "",
  long_description: "",
};

export default function PageCreate() {
  return <PageForm initialValues={initialValues} />;
}
