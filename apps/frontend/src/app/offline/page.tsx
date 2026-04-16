export default function OfflinePage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-dvh px-6 text-center">
      <div className="text-6xl mb-4">📡</div>
      <h1 className="text-xl font-bold text-[var(--color-text)] mb-2">
        Cevrimdisi
      </h1>
      <p className="text-[var(--color-text-muted)] text-sm">
        Internet baglantiniz yok. Lutfen baglantiyi kontrol edin ve tekrar deneyin.
      </p>
    </div>
  );
}
