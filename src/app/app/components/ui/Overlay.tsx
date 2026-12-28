export default function Overlay() {
    return (
        <>
            <div className="absolute inset-x-0 lg:hidden top-0 h-[10vh] bg-linear-to-b from-blue-900 via-blue-900/50 to-transparent" />
            <div className="absolute inset-x-0 lg:hidden bottom-0 h-[10vh] bg-linear-to-b from-transparent via-white/50 to-white" />
        </>
    )
}