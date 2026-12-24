import { getLocaleDictionary, SupportedLocales } from "../../../../../lib/ui/i18n.js";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const lang = searchParams.get("lang") || SupportedLocales.EN;

    const data = getLocaleDictionary(lang);
    return Response.json({ success: true, ...data });
  } catch (err) {
    return Response.json({ error: "Internal server error.", code: "I18N_ERROR" }, { status: 500 });
  }
}
