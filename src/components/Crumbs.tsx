import { Link } from "react-router-dom";

const Crumbs = ({ trail, here }: { trail: [string, string][]; here: string }) => (
  <nav aria-label="You are here" className="text-[14px] text-[#7f6a5c] mb-6">
    <ol className="flex flex-wrap gap-x-2">
      {[["Home", "/"] as [string, string], ...trail].map(([name, path]) => (
        <li key={path}>
          <Link to={path} className="underline-offset-4 hover:underline hover:text-[#24120d]">{name}</Link>
          <span aria-hidden="true" className="ml-2">/</span>
        </li>
      ))}
      <li aria-current="page" className="text-[#24120d]">{here}</li>
    </ol>
  </nav>
);

export default Crumbs;
