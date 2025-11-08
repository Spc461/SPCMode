"use client";

import { usePathname, useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { Button } from './ui/button';

const PageHeader = () => {
    const pathname = usePathname();
    const router = useRouter();

    const getTitle = () => {
        if (pathname.startsWith('/stats')) return 'Your Stats';
        if (pathname.startsWith('/settings')) return 'Settings';
        return '';
    };

    const title = getTitle();
    const showBackButton = pathname !== '/';

    if (!title) return null;

    return (
        <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-lg">
            <div className="container mx-auto flex h-20 items-center px-4">
                {showBackButton && (
                    <Button variant="ghost" size="icon" className="mr-2" onClick={() => router.back()}>
                        <ArrowLeft />
                    </Button>
                )}
                <h1 className="text-xl font-bold tracking-tight">{title}</h1>
            </div>
        </header>
    );
};

export default PageHeader;
