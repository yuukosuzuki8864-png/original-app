export function WelcomeSection({ userName }: { userName: string }) {
  return (
    <section className="flex flex-col gap-3 lg:flex-row lg:gap-4">
      <div className="flex min-h-[86px] flex-col justify-center rounded-xl border border-[#dce2da] bg-white p-4 lg:h-24 lg:min-w-[400px]">
        <p className="text-xl font-medium lg:text-2xl">おかえりなさい、{userName}さん</p>
        <p className="text-sm text-[#7c8985]">今日もいい一日になりますように</p>
      </div>
      <div
        className="relative min-h-[49px] flex-1 overflow-hidden rounded-xl border border-[#dce2da] bg-cover bg-center lg:h-24"
        style={{
          backgroundImage:
            "linear-gradient(120deg, rgba(66,108,76,0.45), rgba(101,150,106,0.2)), url('/images/landscape.svg')",
        }}
      >
        <p className="absolute bottom-3 left-4 text-sm font-medium text-white drop-shadow">
          好きなもので満たされる暮らしへ
        </p>
      </div>
    </section>
  );
}
