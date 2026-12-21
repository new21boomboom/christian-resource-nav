import { defaultLocale } from "@/lib/i18n/locales";
import { publicFaithStatement, publicPageMetadata } from "@/lib/i18n/public-pages";

export const generateMetadata = () => publicPageMetadata(defaultLocale, "/faith-statement");
export default publicFaithStatement;
