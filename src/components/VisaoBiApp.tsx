"use client";

import { useEffect, useRef } from "react";

interface VisaoBiAppProps {
  scriptSrc?: string;
}

export default function VisaoBiApp({ scriptSrc = "/legacy/app.js" }: VisaoBiAppProps) {
  const initializedRef = useRef(false);

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    const existing = document.querySelector(`script[data-visaobi-script="${scriptSrc}"]`);
    if (existing) {
      existing.remove();
    }

    const script = document.createElement("script");
    script.src = scriptSrc;
    script.async = false;
    script.dataset.visaobiScript = scriptSrc;
    document.body.appendChild(script);
  }, [scriptSrc]);

  return (
    <>
      <header>
        <span className="brand">📊 VisãoBI</span>
        <nav id="nav"></nav>
      </header>
      <main id="app"></main>
    </>
  );
}
