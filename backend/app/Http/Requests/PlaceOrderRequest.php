<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class PlaceOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'customer_name' => [
                'required',
                'string',
                'max:255',
            ],

            'customer_email' => [
                'required',
                'email',
                'max:255',
            ],

            'customer_phone' => [
                'required',
                'string',
                'max:30',
            ],

            'shipping_address' => [
                'required',
                'string',
                'max:255',
            ],

            'shipping_address_2' => [
                'nullable',
                'string',
                'max:255',
            ],

            'shipping_city' => [
                'required',
                'string',
                'max:100',
            ],

            'shipping_state' => [
                'nullable',
                'string',
                'max:100',
            ],

            'shipping_postal_code' => [
                'nullable',
                'string',
                'max:30',
            ],

            'shipping_country' => [
                'required',
                'string',
                'max:100',
            ],

            'notes' => [
                'nullable',
                'string',
                'max:1000',
            ],
        ];
    }
}
