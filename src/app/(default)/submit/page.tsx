import { defaultLocale } from "@/lib/i18n/locales";
import { publicSubmission, publicPageMetadata } from "@/lib/i18n/public-pages";

export const generateMetadata = () => publicPageMetadata(defaultLocale, "/submit");
export default publicSubmission;
