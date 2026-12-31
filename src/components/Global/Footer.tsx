"use client";

import { SITE_CONFIG, SITE_LINKS } from "@/lib/site";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { usePathname } from "next/navigation";
import { FaFacebookF, FaInstagram, FaLinkedinIn, FaTiktok, FaWhatsapp, FaXTwitter, FaYoutube } from "react-icons/fa6";
import { Plus, X } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { getPublicSettings } from "@/lib/api/settings";
import { cn } from "@/lib/utils";

type FooterData = {
    title: string;
    links: {
        title: string;
        href: string;
    }[];
};

const footerSections: FooterData[] = [
    {
        title: "Quick Links",
        links: [
            { title: "Home", href: "/" },
            { title: "About", href: "/about" },
            { title: "Services", href: "/services" },
            { title: "Pricing", href: "/pricing" },
            { title: "Blog", href: "/blog" },
            { title: "Our Work", href: "/work" },
            { title: "Contact", href: "/contact" },
        ],
    },
    {
        title: "Services",
        links: [
            { title: "Business Websites", href: "/services/static-html-website" },
            { title: "Editable Websites", href: "/services/dynamic-website-development" },
            { title: "Full Stack Development", href: "/services/full-stack-website-development" },
            { title: "App Development", href: "/services/app-development" },
        ],
    },
];

const Footer = () => {
    const pathname = usePathname();
    const [showAllSocials, setShowAllSocials] = useState(false);
    const { data: settings } = useQuery({
        queryKey: ["public-settings"],
        queryFn: getPublicSettings,
    });
    const emailHref = settings?.email ? `mailto:${settings.email}` : SITE_LINKS.mailto;
    const phoneHref = settings?.phoneE164
        ? `tel:${settings.phoneE164}`
        : settings?.phone
            ? `tel:${settings.phone}`
            : SITE_LINKS.tel;

    const isActiveRoute = (href: string) => {
        if (href === "/") return pathname === "/";
        return pathname === href || pathname.startsWith(`${href}/`);
    };

    const iconClass = "text-[#E9F3E6]/85 transition-colors hover:text-[#E9F3E6]";
    const allSocialIcons = [
        { href: settings?.instagram || SITE_LINKS.instagram, icon: <FaInstagram size={20} />, label: "Instagram" },
        { href: settings?.linkedin || SITE_LINKS.linkedin, icon: <FaLinkedinIn size={20} />, label: "LinkedIn" },
        { href: settings?.whatsapp || SITE_LINKS.whatsapp, icon: <FaWhatsapp size={20} />, label: "WhatsApp" },
        { href: settings?.facebook || SITE_LINKS.facebook, icon: <FaFacebookF size={18} />, label: "Facebook" },
        { href: settings?.youtube || SITE_LINKS.youtube, icon: <FaYoutube size={20} />, label: "YouTube" },
        { href: settings?.tiktok || "#", icon: <FaTiktok size={18} />, label: "TikTok" },
        { href: settings?.x || "#", icon: <FaXTwitter size={18} />, label: "X (Twitter)" },
    ].filter(item => item.href !== "#");
    const visibleIcons = showAllSocials ? allSocialIcons : allSocialIcons.slice(0, 4);
    const hiddenCount = allSocialIcons.length - 4;

    return (
        <footer className="relative overflow-hidden bg-[#0A211F] py-10 text-[#E9F3E6]">
            <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-[url('/footer.avif')] bg-cover bg-center opacity-[0.10]"
            />

            <div className="relative mx-auto max-w-7xl px-4 lg:px-8 xl:px-16">
                <div className="flex flex-col gap-6 sm:gap-12">
                    <div className="grid grid-cols-2 gap-x-8 gap-y-10 px-6 py-12 sm:grid-cols-4 md:grid-cols-7 lg:grid-cols-12 xl:px-0">
                        <div className="col-span-full lg:col-span-4">
                            <div className="flex flex-col gap-6 animate-in fill-mode-both slide-in-from-bottom-10 fade-in duration-1000 delay-100 ease-in-out">
                                <Link href="/" className="flex items-center">
                                    <Image
                                        src="/quzex.png"
                                        alt={SITE_CONFIG.name}
                                        width={470}
                                        height={207}
                                        className="h-12 w-auto object-contain"
                                    />
                                    <span className="sr-only">{SITE_CONFIG.name}</span>
                                </Link>

                                <p className="text-base font-normal text-[#E9F3E6]/85">
                                    We deliver high-quality websites, dependable support, and
                                    tailored solutions built around your business needs.
                                </p>

                                <div className="flex items-center gap-3 flex-wrap">
                                    {visibleIcons.map((social) => (
                                        <a
                                            key={social.label}
                                            href={social.href}
                                            className={iconClass}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            aria-label={social.label}
                                        >
                                            {social.icon}
                                        </a>
                                    ))}
                                    <button
                                        type="button"
                                        onClick={() => setShowAllSocials((prev) => !prev)}
                                        aria-label={showAllSocials ? "Show fewer social links" : "Show more social links"}
                                        className="flex items-center gap-1 rounded-full border border-white/15 bg-white/8 px-2.5 py-1 text-xs font-medium text-[#E9F3E6]/70 transition-all duration-200 hover:border-white/30 hover:bg-white/14 hover:text-[#E9F3E6]"
                                    >
                                        {showAllSocials ? (
                                            <>
                                                <X size={10} />
                                                <span>Less</span>
                                            </>
                                        ) : (
                                            <>
                                                <Plus size={10} />
                                                <span>{hiddenCount}</span>
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="col-span-1 hidden lg:block" />

                        {footerSections.map(({ title, links }, index) => (
                            <div key={index} className="col-span-2">
                                <div className="flex flex-col gap-4 animate-in fill-mode-both slide-in-from-bottom-10 fade-in duration-1000 delay-100 ease-in-out">
                                    <p className="text-base font-medium text-[#E9F3E6]">{title}</p>
                                    <ul className="flex flex-col gap-3">
                                        {links.map(({ title: linkTitle, href }) => (
                                            <li key={linkTitle}>
                                                <Link
                                                    href={href}
                                                    className={cn(
                                                        "text-base font-normal transition-colors",
                                                        title === "Quick Links" && isActiveRoute(href)
                                                            ? "text-[#D8F782]"
                                                            : "text-[#E9F3E6]/85 hover:text-[#D8F782]"
                                                    )}
                                                >
                                                    {linkTitle}
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        ))}

                        <div className="col-span-3">
                            <div className="flex flex-col gap-4 animate-in fill-mode-both slide-in-from-bottom-10 fade-in duration-1000 delay-100 ease-in-out">
                                <p className="text-base font-medium text-[#E9F3E6]">Contact</p>
                                <ul className="flex flex-col gap-3">
                                    <li>
                                        <p className="text-base font-normal text-[#E9F3E6]/85">
                                            205 E Benson Blvd, Anchorage, AK 99503
                                        </p>
                                    </li>
                                    <li>
                                        <a
                                            href={emailHref}
                                            className="text-base font-normal text-[#E9F3E6]/85 transition-colors hover:text-[#D8F782]"
                                        >
                                            {settings?.email || SITE_CONFIG.email}
                                        </a>
                                    </li>
                                    <li>
                                        <a
                                            href={phoneHref}
                                            className="text-base font-normal text-[#E9F3E6]/85 transition-colors hover:text-[#D8F782]"
                                        >
                                            {settings?.phone || SITE_CONFIG.phone}
                                        </a>
                                    </li>
                                    <li>
                                        <Link
                                            href="/contact"
                                            className={cn(
                                                "text-base font-normal transition-colors",
                                                isActiveRoute("/contact")
                                                    ? "text-[#D8F782]"
                                                    : "text-[#E9F3E6]/85 hover:text-[#D8F782]"
                                            )}
                                        >
                                            Get a quote
                                        </Link>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    <Separator orientation="horizontal" className="bg-white/10" />

                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm font-normal text-[#E9F3E6]/85 animate-in fill-mode-both slide-in-from-bottom-10 fade-in duration-1000 delay-100 ease-in-out">
                        <p>
                            Copyright © {new Date().getFullYear()} {SITE_CONFIG.name}. All Rights Reserved
                        </p>
                        <div className="flex items-center gap-4 text-xs sm:text-sm">
                            <Link
                                href="/privacy-policy"
                                className={cn(
                                    "transition-colors hover:text-[#D8F782]",
                                    isActiveRoute("/privacy-policy") ? "text-[#D8F782]" : "text-[#E9F3E6]/70"
                                )}
                            >
                                Privacy Policy
                            </Link>
                            <span className="text-white/20">·</span>
                            <Link
                                href="/terms-of-service"
                                className={cn(
                                    "transition-colors hover:text-[#D8F782]",
                                    isActiveRoute("/terms-of-service") ? "text-[#D8F782]" : "text-[#E9F3E6]/70"
                                )}
                            >
                                Terms of Service
                            </Link>
                            <span className="text-white/20">·</span>
                            <Link
                                href="/brand-assets"
                                className={cn(
                                    "transition-colors hover:text-[#D8F782]",
                                    isActiveRoute("/brand-assets") ? "text-[#D8F782]" : "text-[#E9F3E6]/70"
                                )}
                            >
                                Brand Assets
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
