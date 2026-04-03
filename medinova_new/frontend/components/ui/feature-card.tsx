import type React from "react";

interface SubFeature {
    text: string;
    color: string;
}

interface FeatureCardProps {
    icon: React.ReactNode;
    title: string;
    description: string;
    subFeatures?: SubFeature[];
}

export function FeatureCard({
    icon,
    title,
    description,
    subFeatures = [],
}: FeatureCardProps) {
    return (
        <div className="relative group">
            {/* Gradient background card */}
            <div className="absolute inset-0 bg-gradient-to-br from-brand-slate-blue/10 via-brand-slate-blue/5 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

            <div className="relative p-6 md:p-8 rounded-2xl border-2 border-brand-slate-blue/20 bg-gradient-to-br from-white via-brand-slate-blue/5 to-brand-teal/10 hover:border-brand-slate-blue/40 transition-all duration-300 h-full flex flex-col">
                {/* Icon */}
                <div className="mb-4 inline-flex w-fit p-3 rounded-xl bg-brand-slate-blue/10">
                    {icon}
                </div>

                {/* Title */}
                <h3 className="text-xl font-bold text-brand-dark mb-3 leading-tight">
                    {title}
                </h3>

                {/* Description */}
                <p className="text-brand-dark/70 text-sm md:text-base mb-6 flex-grow">
                    {description}
                </p>

                {/* Sub Features */}
                {subFeatures.length > 0 && (
                    <div className="space-y-2 pt-4 border-t border-brand-slate-blue/10">
                        {subFeatures.map((feature, index) => (
                            <div key={index} className="flex items-center gap-2">
                                <span className="inline-flex h-1.5 w-1.5 rounded-full bg-brand-slate-blue" />
                                <span className="text-xs md:text-sm text-brand-dark/60 font-medium">
                                    {feature.text}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}