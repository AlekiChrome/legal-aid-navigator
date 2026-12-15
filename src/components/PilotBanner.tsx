"use client";

import { useEffect, useState } from "react";

const TEXT: Record<string, { label: string; body: string }> = {
  en: { label: "Pilot", body: "Listings are taken from each organization's official website and haven't been phone-checked yet. Please call to confirm." },
  es: { label: "Piloto", body: "Los datos vienen del sitio web oficial de cada organización y aún no se han verificado por teléfono. Llame para confirmar." },
  zh: { label: "试用版", body: "信息来自各机构的官方网站，尚未电话核实。请打电话确认。" },
};

/** Shown on every page in pilot mode, in whichever language the visitor picked. */
export function PilotBanner() {
  const [lang, setLang] = useState("en");
  useEffect(() => {
    const read = () => setLang(document.documentElement.lang.slice(0, 2));
    read();
    const watch = new MutationObserver(read);
    watch.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    return () => watch.disconnect();
  }, []);
  const t = TEXT[lang] ?? TEXT.en;
  return (
    <div className="pilot-banner" role="note">
      <strong>{t.label}</strong> {t.body}
    </div>
  );
}
