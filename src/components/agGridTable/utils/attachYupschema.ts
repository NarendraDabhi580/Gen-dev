import * as yup from "yup";

/**
 * Yup validation config
 */
const validationConfig: yup.ValidateOptions = {
  abortEarly: false,
  strict: false,
};

/**
 * Schema metadata types
 */
export interface GridYupSchemaMetaDataType {
  type: "string" | "number" | "boolean" | "date";
  rules?: YupRulesType[];
}

export interface YupRulesType {
  name: string;
  params: any[];
}

/**
 * Supported Yup schema types
 */
type SupportedSchema =
  | yup.StringSchema
  | yup.NumberSchema
  | yup.BooleanSchema
  | yup.DateSchema;

/**
 * Node error structure
 */
interface NodeError {
  field: string;
  message: string;
  touched: boolean;
}

/**
 * Minimal node contract (AG-Grid compatible)
 */
interface NodeType {
  data: {
    errors?: NodeError[];
    [key: string]: any;
  };
  setData: (data: any) => void;
}

/**
 * Public API
 */
export const parseYupSchemaAndAttachMethod = (
  schemaValidation?: GridYupSchemaMetaDataType,
  node?: NodeType,
  field?: string
) => {
  if (!schemaValidation || !node || !field) {
    return undefined;
  }

  const { type, rules } = schemaValidation;

  const schemaFactory = getYupFactory(type);
  if (!schemaFactory) {
    return undefined;
  }

  let validator = schemaFactory();

  if (Array.isArray(rules)) {
    validator = applyRules(validator, rules);
  }

  return createValidatorExecutor(validator);
};

/**
 * Returns correct Yup schema factory
 */
const getYupFactory = (
  type: GridYupSchemaMetaDataType["type"]
): (() => SupportedSchema) | undefined => {
  switch (type) {
    case "string":
      return yup.string;
    case "number":
      return yup.number;
    case "boolean":
      return yup.boolean;
    case "date":
      return yup.date;
    default:
      return undefined;
  }
};

/**
 * Applies rules dynamically
 */
const applyRules = (
  validator: SupportedSchema,
  rules: YupRulesType[]
): SupportedSchema => {
  return rules.reduce((acc, rule) => {
    const method = (acc as any)[rule.name];

    if (typeof method === "function") {
      return method.apply(acc, rule.params);
    }

    return acc;
  }, validator);
};

/**
 * Validator executor
 * Signature kept compatible with your existing onCellEditingStopped
 */
const createValidatorExecutor =
  (validator: SupportedSchema) =>
  async (
    value: unknown,
    node?: NodeType,
    field?: string,
    _message?: string // ignored, but kept for compatibility
  ): Promise<string | undefined> => {
    if (!node || !field) return undefined;

    try {
      await validator.validate(value, validationConfig);

      // ✅ Remove all errors for this field
      const updatedErrors = (node.data.errors || []).filter(
        (err) => err.field !== field
      );

      node.setData({
        ...node.data,
        errors: updatedErrors,
      });

      return undefined;
    } catch (error: any) {
      if (error instanceof yup.ValidationError) {
        const existingErrors = node.data.errors || [];

        const newErrors: NodeError[] = error.errors.map((msg) => ({
          field,
          message: msg,
          touched: true,
        }));

        const updatedErrors = [
          ...existingErrors.filter((err) => err.field !== field),
          ...newErrors,
        ];

        node.setData({
          ...node.data,
          errors: updatedErrors,
        });

        return error.errors[0];
      }

      return error?.message ?? "Validation error";
    }
  };
