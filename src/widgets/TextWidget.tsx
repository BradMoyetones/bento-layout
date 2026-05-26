import type { WidgetProps } from '@/components/bento/widget-registry';

export function TextWidget({ data }: WidgetProps) {
  return (
    <div className="w-full h-full flex flex-col justify-end p-5 xl:p-8">
      <h2 className="text-2xl xl:text-4xl font-bold text-white mb-2 tracking-tight">
        {data.title}
      </h2>
      {data.description && (
        <p className="text-sm xl:text-base text-white/60 leading-relaxed font-medium">
          {data.description}
        </p>
      )}
    </div>
  );
}
