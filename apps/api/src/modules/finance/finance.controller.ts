import { asyncHandler } from '@/utils/async-handler';
import { created, noContent, ok } from '@/utils/http';

export const createFinanceController = (_service: unknown) => ({
  listAccounts: asyncHandler(async (_req, res) => ok(res, null)),
  createAccount: asyncHandler(async (_req, res) => created(res, null)),
  updateAccount: asyncHandler(async (_req, res) => ok(res, null)),
  archiveAccount: asyncHandler(async (_req, res) => noContent(res)),

  listCategories: asyncHandler(async (_req, res) => ok(res, null)),
  createCategory: asyncHandler(async (_req, res) => created(res, null)),
  updateCategory: asyncHandler(async (_req, res) => ok(res, null)),
  removeCategory: asyncHandler(async (_req, res) => noContent(res)),

  listTransactions: asyncHandler(async (_req, res) => ok(res, null)),
  createTransaction: asyncHandler(async (_req, res) => created(res, null)),
  updateTransaction: asyncHandler(async (_req, res) => ok(res, null)),
  removeTransaction: asyncHandler(async (_req, res) => noContent(res)),

  listBudgets: asyncHandler(async (_req, res) => ok(res, null)),
  createBudget: asyncHandler(async (_req, res) => created(res, null)),
  removeBudget: asyncHandler(async (_req, res) => noContent(res)),
});