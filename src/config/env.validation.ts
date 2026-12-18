import * as Joi from 'joi';

export const envValidationSchema = Joi.object({
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test')
    .default('development'),
  // Railway injects PORT; SERVER_PORT kept for local/dev
  PORT: Joi.number().optional(),
  SERVER_PORT: Joi.number().default(3000),
  APP_NAME: Joi.string().default('Sparquill Stock'),
  APP_URL: Joi.string().uri().optional().allow(''),
  FRONTEND_URL: Joi.string().uri().required(),
  CORS_ORIGINS: Joi.string().optional().allow(''),

  // Prefer DATABASE_URL on Railway/Neon; discrete vars for local
  DATABASE_URL: Joi.string().optional().allow(''),
  DB_HOST: Joi.string().when('DATABASE_URL', {
    is: Joi.exist(),
    then: Joi.optional(),
    otherwise: Joi.required(),
  }),
  DB_PORT: Joi.number().default(5432),
  DB_USERNAME: Joi.string().when('DATABASE_URL', {
    is: Joi.exist(),
    then: Joi.optional(),
    otherwise: Joi.required(),
  }),
  DB_PASSWORD: Joi.string().allow('').when('DATABASE_URL', {
    is: Joi.exist(),
    then: Joi.optional(),
    otherwise: Joi.required(),
  }),
  DB_NAME: Joi.string().when('DATABASE_URL', {
    is: Joi.exist(),
    then: Joi.optional(),
    otherwise: Joi.required(),
  }),
  DB_SYNCHRONIZE: Joi.boolean().truthy('true').falsy('false').default(false),
  DB_SSL: Joi.boolean().truthy('true').falsy('false').optional(),

  JWT_SECRET: Joi.string().min(16).required(),
  JWT_EXPIRES_IN: Joi.string().default('1d'),

  EMAIL_FROM: Joi.string().optional().allow(''),
  RESEND_API_KEY: Joi.string().optional().allow(''),
  EMAIL: Joi.string().optional().allow(''),
  SEND_GRID_API_KEY: Joi.string().optional().allow(''),

  ADMIN_NAME: Joi.string().default('Sparquill Stock Admin'),
  ADMIN_EMAIL: Joi.string().email().required(),
  ADMIN_PASSWORD: Joi.string().min(8).required(),
  ADMIN_ROLE: Joi.string().valid('admin', 'superadmin').default('superadmin'),

  RUN_SEED_ON_BOOT: Joi.boolean().truthy('true').falsy('false').default(false),
});
