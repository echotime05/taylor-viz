import { cn } from "../../lib/utils";
import { ReactNode } from "react";

interface BentoCardProps {
    children: ReactNode;
    className?: string;
    title?: string;
    icon?: ReactNode;
}

export const BentoCard = ({ children, className, title, icon }: BentoCardProps) => {
    return (
        <div
            className={cn(
                "relative overflow-hidden rounded border border-gray-800 bg-gray-900 p-4 transition-colors hover:border-gray-700",
                className
            )}
        >
            {(title || icon) && (
                <div className="mb-3 flex items-center gap-2 text-gray-400">
                    {icon && <span className="text-gray-400">{icon}</span>}
                    {title && <span className="text-xs font-medium uppercase tracking-wider">{title}</span>}
                </div>
            )}

            <div>{children}</div>
        </div>
    );
};
