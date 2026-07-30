import { z } from 'zod';

export const AccountTypeSchema = z.enum(['cash', 'checking', 'savings', 'credit', 'investment', 'other']);
export const TransactionTypeSchema = z.enum(['expense', 'income', 'transfer']);
export const BudgetPeriodSchema = z.enum(['weekly', 'monthly', 'yearly']);

/** Money as decimal string to avoid float drift, max 2 decimal places. */
export const MoneySchema = z.string().regex(/^\d{1,12}(\.\d{1,2})?$/);

export const CurrencyCodeSchema = z.string().regex(/^[A-Z]{3}$/);

const DateStringSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const HexColorSchema = z.string().regex(/^#[0-9a-fA-F]{6}$/);
const UuidSchema = z.string().uuid();

export const CreateAccountSchema = z.object({
  name: z.string().min(1).max(120),
  type: AccountTypeSchema,
  currency: CurrencyCodeSchema.default('USD'),
  openingBalance: MoneySchema.default('0.00'),
});
export type CreateAccountDto = z.infer<typeof CreateAccountSchema>;

export const UpdateAccountSchema = CreateAccountSchema.partial();
export type UpdateAccountDto = z.infer<typeof UpdateAccountSchema>;

export const CreateCategorySchema = z.object({
  name: z.string().min(1).max(80),
  parentId: UuidSchema.nullable().optional(),
  icon: z.string().max(40).optional(),
  color: HexColorSchema.optional(),
  monthlyBudget: MoneySchema.optional(),
});
export type CreateCategoryDto = z.infer<typeof CreateCategorySchema>;

export const UpdateCategorySchema = z.object({
  name: z.string().min(1).max(80).optional(),
  parentId: UuidSchema.nullable().optional(),
  icon: z.string().max(40).nullable().optional(),
  color: HexColorSchema.nullable().optional(),
  monthlyBudget: MoneySchema.nullable().optional(),
});
export type UpdateCategoryDto = z.infer<typeof UpdateCategorySchema>;

export const CreateTransactionSchema = z.object({
  accountId: UuidSchema,
  categoryId: UuidSchema.nullable().optional(),
  type: TransactionTypeSchema,
  amount: MoneySchema,
  currency: CurrencyCodeSchema,
  occurredOn: DateStringSchema,
  payee: z.string().max(200).optional(),
  notes: z.string().max(2000).optional(),
});
export type CreateTransactionDto = z.infer<typeof CreateTransactionSchema>;

export const UpdateTransactionSchema = z.object({
  accountId: UuidSchema.optional(),
  categoryId: UuidSchema.nullable().optional(),
  type: TransactionTypeSchema.optional(),
  amount: MoneySchema.optional(),
  currency: CurrencyCodeSchema.optional(),
  occurredOn: DateStringSchema.optional(),
  payee: z.string().max(200).nullable().optional(),
  notes: z.string().max(2000).nullable().optional(),
});
export type UpdateTransactionDto = z.infer<typeof UpdateTransactionSchema>;

export const CreateBudgetSchema = z.object({
  categoryId: UuidSchema.nullable().optional(),
  amount: MoneySchema,
  period: BudgetPeriodSchema,
  startsOn: DateStringSchema,
  endsOn: DateStringSchema.optional(),
});
export type CreateBudgetDto = z.infer<typeof CreateBudgetSchema>;

export const UpdateBudgetSchema = z.object({
  categoryId: UuidSchema.nullable().optional(),
  amount: MoneySchema.optional(),
  period: BudgetPeriodSchema.optional(),
  startsOn: DateStringSchema.optional(),
  endsOn: DateStringSchema.nullable().optional(),
});
export type UpdateBudgetDto = z.infer<typeof UpdateBudgetSchema>;

export const AccountIdParamSchema = z.object({ id: UuidSchema });
export const CategoryIdParamSchema = z.object({ id: UuidSchema });
export const TransactionIdParamSchema = z.object({ id: UuidSchema });
export const BudgetIdParamSchema = z.object({ id: UuidSchema });

export const ListTransactionsQuerySchema = z.object({
  accountId: UuidSchema.optional(),
  categoryId: UuidSchema.optional(),
  from: DateStringSchema.optional(),
  to: DateStringSchema.optional(),
  cursor: z.string().optional(),
  limit: z.coerce.number().int().positive().max(100).default(20),
});
export type ListTransactionsQuery = z.infer<typeof ListTransactionsQuerySchema>;

export const MonthlyReportQuerySchema = z.object({
  from: DateStringSchema,
  to: DateStringSchema,
});
export type MonthlyReportQuery = z.infer<typeof MonthlyReportQuerySchema>;

export const CategoryBreakdownQuerySchema = z.object({
  from: DateStringSchema,
  to: DateStringSchema,
  type: TransactionTypeSchema.default('expense'),
});
export type CategoryBreakdownQuery = z.infer<typeof CategoryBreakdownQuerySchema>;