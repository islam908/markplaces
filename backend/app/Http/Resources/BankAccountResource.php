<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BankAccountResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => (string) $this->id,
            'bankName' => $this->bank_name,
            'beneficiaryName' => $this->beneficiary_name,
            'iban' => $this->iban,
            'accountNumber' => $this->account_number,
            'logo' => $this->logo,
            'isActive' => $this->is_active,
            'createdAt' => $this->created_at->toISOString(),
        ];
    }
}
