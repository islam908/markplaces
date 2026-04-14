<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreBankAccountRequest;
use App\Http\Resources\BankAccountResource;
use App\Models\BankAccount;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BankAccountController extends Controller
{
    /**
     * GET /api/v1/admin/bank-accounts
     */
    public function index(): JsonResponse
    {
        $accounts = BankAccount::orderByDesc('created_at')->get();

        return $this->success(BankAccountResource::collection($accounts));
    }

    /**
     * POST /api/v1/admin/bank-accounts
     */
    public function store(StoreBankAccountRequest $request): JsonResponse
    {
        $data = $request->validated();

        $account = BankAccount::create($data);

        return $this->created(new BankAccountResource($account), 'تم إضافة الحساب البنكي');
    }

    /**
     * PUT /api/v1/admin/bank-accounts/{bankAccount}
     */
    public function update(StoreBankAccountRequest $request, BankAccount $bankAccount): JsonResponse
    {
        $data = $request->validated();

        $bankAccount->update($data);

        return $this->success(new BankAccountResource($bankAccount->fresh()), 'تم تحديث الحساب البنكي');
    }

    /**
     * DELETE /api/v1/admin/bank-accounts/{bankAccount}
     */
    public function destroy(BankAccount $bankAccount): JsonResponse
    {
        $bankAccount->delete();

        return $this->success(null, 'تم حذف الحساب البنكي');
    }

    /**
     * PUT /api/v1/admin/bank-accounts/{bankAccount}/toggle
     */
    public function toggle(BankAccount $bankAccount): JsonResponse
    {
        $bankAccount->update(['is_active' => !$bankAccount->is_active]);

        return $this->success(
            new BankAccountResource($bankAccount->fresh()),
            $bankAccount->fresh()->is_active ? 'تم تفعيل الحساب' : 'تم تعطيل الحساب'
        );
    }
}
