import Image from "next/image";

export default function Avatar({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  return (
    <div className={`rounded-full overflow-hidden ${className}`}>
      <Image
        width={40}
        height={40}
        alt=""
        src={`https://api.dicebear.com/9.x/adventurer-neutral/png?seed=${name}`}
      />
    </div>
  );
}
