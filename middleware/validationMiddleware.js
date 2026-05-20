export const validate = (rules = {}) => (req, res, next) => {
    const errors = [];

    for (const [field, rule] of Object.entries(rules))
    {
        const value = req.body?.[field];
        const required = typeof rule === "object" ? rule.required : Boolean(rule);
        const type = typeof rule === "object" ? rule.type : undefined;

        if (required && (value === undefined || value === null || value === ""))
        {
            errors.push(`${field} is required`);
            continue;
        }

        if (
            value !== undefined &&
            type &&
            type !== "array" &&
            typeof value !== type
        )
        {
            errors.push(`${field} must be a ${type}`);
        }

        if (value !== undefined && type === "array" && !Array.isArray(value))
        {
            errors.push(`${field} must be an array`);
        }
    }

    if (errors.length > 0)
    {
        return res.status(400).json({
            message: "Validation failed",
            errors
        });
    }

    next();
};
