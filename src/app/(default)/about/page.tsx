import { defaultLocale } from "@/lib/i18n/locales";
import { publicAbout, publicPageMetadata } from "@/lib/i18n/public-pages";

export const generateMetadata = () => publicPageMetadata(defaultLocale, "/about");
export default publicAbout;
