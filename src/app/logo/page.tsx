'use client'

import CardBackground from "../app/components/ui/CardBackground"

export default function Home() {
    const appName = 'Duit.Gue';
    return (
        <>
            <CardBackground />
            <span className="text-5xl flex h-[calc(80dvh-17rem)] min-h-56 items-center justify-center font-bold tracking-tight font-mono italic text-white truncate z-10">
                {appName.includes('.') ? (
                    <>
                        {appName.split('.')[0]}
                        <span className="text-amber-400 me-2 font-extrabold">
                            .{appName.split('.').slice(1).join('.')}
                        </span>
                    </>
                ) : (
                    appName
                )}
            </span>
        </>
    )
}