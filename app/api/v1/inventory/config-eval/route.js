import { evaluateConfigTemplate, validateHandoverChecklist } from "../../../../../lib/inventory/config-templates.js";
import { requireAuth } from "../../../../../lib/auth/require-auth.js";

const json = (data, init) => Response.json(data, init);

export async function POST(req) {
  try {
    const auth = await requireAuth(req);
    if (!auth.ok) return auth.response;

    const body = await req.json();
    const { action = "evaluate", templateKey = "WEBCASTING_LAPTOP", config, checklist } = body;

    if (action === "checklist") {
      const checkResult = validateHandoverChecklist(checklist || {});
      return json({ success: true, checklist: checkResult });
    }

    if (!config) {
      return json({ error: "Hardware configuration object is required." }, { status: 400 });
    }

    const evaluation = evaluateConfigTemplate(config, templateKey);

    return json({
      success: true,
      evaluation,
    });
  } catch {
    return json({ error: "Error evaluating configuration." }, { status: 500 });
  }
}
