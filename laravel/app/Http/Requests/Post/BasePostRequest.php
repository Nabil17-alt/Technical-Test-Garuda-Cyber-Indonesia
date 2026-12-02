<?php

namespace App\Http\Requests\Post;

use Illuminate\Foundation\Http\FormRequest;

abstract class BasePostRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     * Fine-grained ownership checks are handled via PostPolicy in the controller.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Shared validation rules for creating and updating posts.
     *
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'min:3', 'max:255'],
            'body' => ['required', 'string', 'min:10'],
        ];
    }
}

