import type { ComponentProps, MouseEvent } from "react";

type LinkProps = ComponentProps<"a"> & {
  prefetch?: boolean;
  replace?: boolean;
  scroll?: boolean;
  onNavigate?: (event: { preventDefault(): void }) => void;
};

export default function Link({ prefetch: _prefetch, replace: _replace, scroll: _scroll, onClick, onNavigate, ...props }: LinkProps) {
  function navigate(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    if (!onNavigate || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.currentTarget;
    if ((link.target && link.target !== "_self") || link.hasAttribute("download") || link.origin !== window.location.origin) return;
    onNavigate({ preventDefault: () => event.preventDefault() });
  }

  return <a {...props} onClick={onClick || onNavigate ? navigate : undefined} />;
}
