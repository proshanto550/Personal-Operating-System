import { Router } from 'express';
import { API_PREFIX, API_VERSION } from '@/config/constants';
import { validate } from '@/shared/middleware';
import { authenticate } from '@/shared/middleware/authenticate';
import {
  AccountIdParamSchema,
  BudgetIdParamSchema,
  CategoryBreakdownQuerySchema,
  CategoryIdParamSchema,
  CreateAccountSchema,
  CreateBudgetSchema,
  CreateCategorySchema,
  CreateTransactionSchema,
  ListTransactionsQuerySchema,
  MonthlyReportQuerySchema,
  TransactionIdParamSchema,
  UpdateAccountSchema,
  UpdateBudgetSchema,
  UpdateCategorySchema,
  UpdateTransactionSchema,
} from './finance.schema';
import { createFinanceController } from './finance.controller';
import { createFinanceRepository } from './finance.repository';
import { createFinanceService } from './finance.service';

export const buildFinanceRouter = (): Router => {
  const router = Router();
  router.use(authenticate);

  const repo = createFinanceRepository();
  const service = createFinanceService(repo);
  const controller = createFinanceController(service);

  // accounts
  router.get('/accounts', controller.listAccounts);
  router.post('/accounts', validate(CreateAccountSchema), controller.createAccount);
  router.patch(
    '/accounts/:id',
    validate(AccountIdParamSchema, 'params'),
    validate(UpdateAccountSchema),
    controller.updateAccount,
  );
  router.delete(
    '/accounts/:id',
    validate(AccountIdParamSchema, 'params'),
    controller.archiveAccount,
  );

  // categories
  router.get('/categories', controller.listCategories);
  router.post('/categories', validate(CreateCategorySchema), controller.createCategory);
  router.patch(
    '/categories/:id',
    validate(CategoryIdParamSchema, 'params'),
    validate(UpdateCategorySchema),
    controller.updateCategory,
  );
  router.delete(
    '/categories/:id',
    validate(CategoryIdParamSchema, 'params'),
    controller.removeCategory,
  );

  // transactions
  router.get(
    '/transactions',
    validate(ListTransactionsQuerySchema, 'query'),
    controller.listTransactions,
  );
  router.post(
    '/transactions',
    validate(CreateTransactionSchema),
    controller.createTransaction,
  );
  router.patch(
    '/transactions/:id',
    validate(TransactionIdParamSchema, 'params'),
    validate(UpdateTransactionSchema),
    controller.updateTransaction,
  );
  router.delete(
    '/transactions/:id',
    validate(TransactionIdParamSchema, 'params'),
    controller.removeTransaction,
  );

  // budgets
  router.get('/budgets', controller.listBudgets);
  router.post('/budgets', validate(CreateBudgetSchema), controller.createBudget);
  router.patch(
    '/budgets/:id',
    validate(BudgetIdParamSchema, 'params'),
    validate(UpdateBudgetSchema),
    controller.updateBudget,
  );
  router.delete(
    '/budgets/:id',
    validate(BudgetIdParamSchema, 'params'),
    controller.removeBudget,
  );

  // analytics
  router.get(
    '/reports/monthly',
    validate(MonthlyReportQuerySchema, 'query'),
    controller.monthlyReport,
  );
  router.get(
    '/reports/category-breakdown',
    validate(CategoryBreakdownQuerySchema, 'query'),
    controller.categoryBreakdown,
  );

  return router;
};

export const FINANCE_ROUTE = `${API_PREFIX}/${API_VERSION}/finance` as const;