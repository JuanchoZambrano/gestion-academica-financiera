import Joi from 'joi';

export const envValidationSchema = Joi.object({
  JWT_SECRET: Joi.string().min(25).required(),

  DATABASE_URL: Joi.string()
    .uri({ scheme: ['postgresql'] })
    .required(),

  DIRECT_URL: Joi.string()
    .uri({ scheme: ['postgresql'] })
    .required(),

  PORT: Joi.number().integer().min(1).max(65535).default(3000),

  JWT_EXPIRES_IN: Joi.string()
    .pattern(/^\d+[smhd]$/)
    .required()
    .messages({
      'string.pattern.base':
        'JWT_EXPIRES_IN debe tener un formato válido (ej. 15m, 2h, 7d)',
    }),

  MOCKPAY_API_URL: Joi.string()
    .uri({ scheme: ['https'] })
    .required(),

  MOCKPAY_SECRET_KEY: Joi.string().min(10).required(),
});
