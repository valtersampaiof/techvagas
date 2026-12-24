"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** Link do menu que destaca a página em que a pessoa está. */
export function LinkDoMenu({ href, children }: { href: string; children: React.ReactNode }) {
  const caminho = usePathname();
  const ativo = caminho === href || caminho.startsWith(`${href}/`);
  return (
    <Link
      href={href}
      aria-current={ativo ? "page" : undefined}
      className={`inline-flex items-center whitespace-nowrap px-2.5 py-1.5 text-sm underline-offset-8 ${
        ativo ? "font-bold text-white underline decoration-gema decoration-4" : "text-indigo-100 hover:text-gema"
      }`}
    >
      {children}
    </Link>
  );
}
