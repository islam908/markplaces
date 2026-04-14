<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class StoreBankAccountRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'bank_name' => ['required', 'string', 'max:255'],
            'beneficiary_name' => ['required', 'string', 'max:255'],
            'iban' => ['required', 'string', 'max:50'],
            'account_number' => ['nullable', 'string', 'max:30'],
            'logo' => ['nullable', 'string', 'max:500'],
            'is_active' => ['boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'bank_name.required' => 'اسم البنك مطلوب',
            'beneficiary_name.required' => 'اسم المستفيد مطلوب',
            'iban.required' => 'الآيبان مطلوب',
        ];
    }
}
