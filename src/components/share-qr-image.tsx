/* eslint-disable @next/next/no-img-element */

import { renderSVG } from "uqr";

export function ShareQrImage({ url, alt }: { url: string; alt: string }) {
  const code = renderSVG(url, { border: 4, ecc: "M", blackColor: "url(#brand-qr)" }).replace("<rect", [
    '<defs><linearGradient id="brand-qr" x2="100%" y2="100%">',
    '<stop stop-color="#007569"/><stop offset=".43" stop-color="#185CA8"/>',
    '<stop offset=".8" stop-color="#5637A5"/><stop offset="1" stop-color="#763399"/>',
    '</linearGradient></defs><rect',
  ].join(""));
  return <img src={`data:image/svg+xml,${encodeURIComponent(code)}`} width={144} height={144} alt={alt} />;
}
