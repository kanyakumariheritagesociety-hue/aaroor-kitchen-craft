import { BRAND } from "@/data/brand";

/** "Cut it. Pour it. Sorted." as one highlighted line, for next to the logo. */
const Steps = ({ className = "" }: { className?: string }) => (
  <span className={`steps ${className}`}>
    {BRAND.steps.map((s) => (
      <em key={s}>{s} </em>
    ))}
  </span>
);

export default Steps;
