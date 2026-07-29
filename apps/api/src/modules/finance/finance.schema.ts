import { z } from 'zod';

export const AccountTypeSchema = z.enum(['cash', 'checking', 'savings', 'credit', 'investment', 'other']);
export const TransactionTypeSchema = z.enum(['expense', 'income', 'transfer']);
export const BudgetPeriodSchema = z.enum(['weekly', 'monthly', 'yearly']);

/** Money as decimal string to avoid float drift, max 2 decimal places. */
export const MoneySchema = z.string().regex(/^\d{1,12}(\.\d{1,2})?$/);

export const CurrencyCodeSchema = z.string().regex(/^[A-Z]{3}$/);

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
  parentId: z.string().uuid().nullable().optional(),
  icon: z.string().max(40).optional(),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  monthlyBudget: MoneySchema.optional(),
});
export type CreateCategoryDto = z.infer<typeof CreateCategorySchema>;

export const CreateTransactionSchema = z.object({
  accountId: z.string().uuid(),
  categoryId: z.string().uuid().nullable().optional(),
  type: TransactionTypeSchema,
  amount: MoneySchema,
  currency: CurrencyCodeSchema,
  occurredOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  payee: z.string().max(200).optional(),
  notes: z.string().max(2000).optional(),
});
export type CreateTransactionDto = z.infer<typeof CreateTransactionSchema>;

export const CreateBudgetSchema = z.object({
  categoryId: z.string().uuid().nullable().optional(),
  amount: MoneySchema,
  period: BudgetPeriodSchema,
  startsOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endsOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});
export type CreateBudgetDto = z.infer<typeof CreateBudgetSchema>;

export const AccountIdParamSchema = z.object({ id: z.string().uuid() });
export const CategoryIdParamSchema = z.object({ id: z.string().uuid() });
export const TransactionIdParamSchema = z.object({ id: z.string().uuid() });

export const ListTransactionsQuerySchema = z.object({
  accountId: z.string().uuid().optional(),
  categoryId: z.string().uuid().optional(),
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  cursor: z.string().optional(),
  limit: z.coerce.number().int().positive().max(100).default(20),
});
export type ListTransactionsQuery = z.infer<typeof ListTransactionsQuerySchema>;