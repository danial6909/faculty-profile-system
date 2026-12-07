import Card from "@/components/ui/card";

export default async function ComingSoonPage({ params }) {
  const { slug } = await params;
  return (
    <Card title="این بخش به‌زودی ساخته می‌شود">
      <p dir="ltr" className="text-xs text-neutral-400">
        /panel/{slug.join("/")}
      </p>
    </Card>
  );
}