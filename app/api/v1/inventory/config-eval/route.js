import { evaluateConfigTemplate, validateHandoverChecklist } from "../../../../../lib/inventory/config-templates.js";

const json = (data, init) => Response.json(data, init);

export async function POST(req) {
  try {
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
  } catch (err) {
    return json({ error: err.message || "Error evaluating configuration." }, { status: 500 });
  }
}
