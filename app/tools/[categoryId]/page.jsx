import PCProductSelector from "../../Componant/pc-builder/PCProductSelector";

export default async function Page({ params }) {
  const { categoryId } = await params;

  return (
    <PCProductSelector
      categorySlug={categoryId}
    />
  );
}