import * as React from "react";
import Link from "next/link";
import Image from "next/image";

const Logo = ({ variant = "auto" }: { variant?: "auto" | "light" | "dark" }) => {
    const isDark = variant === "dark"; // "auto" will be treated as light
    return (
        <Link href="/" className="flex items-baseline gap-3" prefetch={false}>
            <Image
                src={isDark ? "/medinova-logo.svg" : "/medinova-logo-light.svg"}
                width={30}
                height={30}
                alt={`Medinova Logo (${isDark ? "dark" : "light"})`}
                className="w-8 h-8"
            />
            <span className={`flex items-baseline text-4xl font-bold ${isDark ? "text-brand-slate-blue" : "text-brand-teal"}`}>
                medinova
            </span>
        </Link>
    );
};

export default Logo;
