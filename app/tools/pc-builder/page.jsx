
import PCBuilder from "../../Componant/pc-builder/PCBuilder"; // ← পাথ ঠিক করে নাও

export const metadata = {
  title: "PC Builder | Apple Gadgets",
  description: "Build your custom PC with Apple Gadgets.",
};

export default function PCBuilderPage() {
  return (
    <div className="min-h-screen bg-gray-50/50">
      <PCBuilder />
    </div>
  );
}