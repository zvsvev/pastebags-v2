import { redirect } from "next/navigation";

interface Props {
  params: { id: string };
}

export default function PasteRedirect({ params }: Props) {
  redirect(`/${params.id}`);
}
