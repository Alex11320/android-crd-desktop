import { z } from "zod";

export const RiskClassSchema = z.enum(['READ_ONLY', 'MUTATE_LOCAL', 'DEVICE_MUTATE', 'FLASH']);

export const ToolDefinitionSchema = z.object({
  tool_id: z.string(),
  tool_version: z.string(),
  description: z.string().optional(),
  checksum: z.string(),
  risk_class: RiskClassSchema,
  requires: z.object({
    adb: z.boolean(),
    fastboot: z.boolean(),
    fastbootd: z.boolean(),
    root: z.boolean()
  }),
  fs_scope: z.array(z.string()),
  arg_schema: z.any(),
  output_schema: z.any()
});

export const PlanSchema = z.object({
  id: z.string(),
  name: z.string(),
  steps: z.array(z.object({
    tool_id: z.string(),
    args: z.any()
  })),
  risk: z.object({
    classification: RiskClassSchema,
    impact: z.string()
  }),
  approvals: z.object({
    required: z.array(z.string()),
    granted: z.array(z.string())
  }).optional()
});

export const DeviceProfileSchema = z.object({
  codename: z.string(),
  brand: z.string(),
  model: z.string(),
  sdk_version: z.number(),
  security_patch: z.string(),
  partitions: z.array(z.object({
    name: z.string(),
    size: z.number(),
    hash: z.string().optional()
  }))
});
