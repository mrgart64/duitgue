'use client'

import type { ReactNode } from 'react'

interface CardBackgroundProps {
    children?: ReactNode
    className?: string
}

export default function CardBackground({
    children,
    className = '',
}: CardBackgroundProps) {
    return (
        <section
            className={`fixed w-full h-[calc(80dvh-17rem)] min-h-56 bg-blue-900 text-white shadow-[inset_0_1px_1px_0_rgba(255,255,255,0.35),inset_0_-18px_16px_-14px_rgba(2,6,23,0.0)] ${className}`}
        >
            {/* Wrapper untuk klip kilap kaca tanpa memotong inverted corner di bawah */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden"
            >
                <div className="absolute -top-12 -left-10 w-56 h-[150%] -skew-x-[24deg] bg-white/[0.06] border-r border-white/10" />
                <div className="absolute -top-12 left-48 w-8 h-[150%] -skew-x-[24deg] bg-white/[0.04]" />
            </div>

            {children}
        </section>
    )
}