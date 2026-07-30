import type { Request } from 'express';
import { asyncHandler } from '@/utils/async-handler';
import { created, noContent, ok } from '@/utils/http';
import type { FinanceService } from './finance.service';

type AuthedRequest = Request & { user: { id: string } };

const userId = (req: Request): string => (req as AuthedRequest).user.id;

export const createFinanceController = (service: FinanceService) => ({
  // ── accounts ──────────────────────────────────────────────────────────
  listAccounts: asyncHandler(async (req, res) =>
    ok(res, await service.listAccounts(userId(req)))),
  getAccount: asyncHandler(async (req, res) =>
    ok(res, await service.getAccount({ userId: userId(req), id: req.params.id! }))),
  createAccount: asyncHandler(async (req, res) =>
    created(res, await service.createAccount({ userId: userId(req), ...req.body }))),
  updateAccount: asyncHandler(async (req, res) =>
    ok(res, await service.updateAccount({ userId: userId(req), id: req.params.id!, ...req.body }))),
  archiveAccount: asyncHandler(async (req, res) => {
    await service.archiveAccount({ userId: userId(req), id: req.params.id! });
    noContent(res);
  }),

  // ── categories ────────────────────────────────────────────────────────
  listCategories: asyncHandler(async (req, res) =>
    ok(res, await service.listCategories(userId(req)))),
  createCategory: asyncHandler(async (req, res) =>
    created(res, await service.createCategory({ userId: userId(req), ...req.body }))),
  updateCategory: asyncHandler(async (req, res) =>
    ok(res, await service.updateCategory({ userId: userId(req), id: req.params.id!, ...req.body }))),
  removeCategory: asyncHandler(async (req, res) => {
    await service.removeCategory({ userId: userId(req), id: req.params.id! });
    noContent(res);
  }),

  // ── transactions ──────────────────────────────────────────────────────
  listTransactions: asyncHandler(async (req, res) =>
    ok(res, await service.listTransactions({ userId: userId(req), ...req.query as any }))),
  createTransaction: asyncHandler(async (req, res) =>
    created(res, await service.createTransaction({ userId: userId(req), ...req.body }))),
  updateTransaction: asyncHandler(async (req, res) =>
    ok(res, await service.updateTransaction({ userId: userId(req), id: req.params.id!, ...req.body }))),
  removeTransaction: asyncHandler(async (req, res) => {
    await service.removeTransaction({ userId: userId(req), id: req.params.id! });
    noContent(res);
  }),

  // ── budgets ───────────────────────────────────────────────────────────
  listBudgets: asyncHandler(async (req, res) =>
    ok(res, await service.listBudgets(userId(req)))),
  createBudget: asyncHandler(async (req, res) =>
    created(res, await service.createBudget({ userId: userId(req), ...req.body }))),
  updateBudget: asyncHandler(async (req, res) =>
    ok(res, await service.updateBudget({ userId: userId(req), id: req.params.id!, ...req.body }))),
  removeBudget: asyncHandler(async (req, res) => {
    await service.removeBudget({ userId: userId(req), id: req.params.id! });
    noContent(res);
  }),

  // ── analytics ─────────────────────────────────────────────────────────
  monthlyReport: asyncHandler(async (req, res) =>
    ok(res, await service.monthlyReport({ userId: userId(req), ...req.query as any }))),
  categoryBreakdown: asyncHandler(async (req, res) =>
    ok(res, await service.categoryBreakdown({
      userId: userId(req),
      ...req.query as any,
    }))),
});