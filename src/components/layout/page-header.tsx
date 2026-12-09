import { BrandMark } from "@/components/brand/brand-mark";

interface PageHeaderProps {
  title: string;
  /** Shows the Marombu mark above the title (Início). */
  showBrand?: boolean;
}

export function PageHeader({ title, showBrand = false }: PageHeaderProps) {
  return (
    <header className="bg-accent px-4 pb-6 pt-10 text-accent-foreground">
      <div className="mx-auto flex max-w-lg flex-col gap-4">
        {showBrand && <BrandMark />}
        <h1 className="text-3xl font-semibold">{title}</h1>
      </div>
    </header>
  );
}
