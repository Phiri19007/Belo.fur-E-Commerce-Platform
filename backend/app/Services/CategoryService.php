<?php

namespace App\Services;

use App\Models\Category;
use Illuminate\Support\Str;

class CategoryService
{
    /**
     * Get all categories with pagination.
     */
    public function getAll(int $perPage = 10)
    {
        return Category::latest()->paginate($perPage);
    }

    /**
     * Get a single category.
     */
    public function getById(int $id): Category
    {
        return Category::findOrFail($id);
    }

    /**
     * Create a new category.
     */
    public function create(array $data): Category
    {
        $data['slug'] = $data['slug'] ?? $this->generateUniqueSlug($data['name']);

        return Category::create($data);
    }

    /**
     * Update an existing category.
     */
    public function update(Category $category, array $data): Category
    {
        $category->update($data);

        return $category->refresh();
    }

    /**
     * Delete a category.
     */
    public function delete(Category $category): void
    {
        $category->delete();
    }

    /**
     * Generate a unique slug.
     */
    private function generateUniqueSlug(string $name): string
    {
        $slug = Str::slug($name);
        $originalSlug = $slug;
        $counter = 1;

        while (Category::where('slug', $slug)->exists()) {
            $slug = $originalSlug . '-' . $counter++;
        }

        return $slug;
    }
}