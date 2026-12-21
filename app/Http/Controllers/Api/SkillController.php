<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SkillController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        return response()->json($this->ownSkills($request)->orderBy('id')->get());
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'level' => ['nullable', 'string', 'max:50'],
        ]);

        return response()->json($this->ownSkills($request)->create($data), 201);
    }

    public function show(Request $request, string $id): JsonResponse
    {
        return response()->json($this->ownSkills($request)->findOrFail($id));
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $skill = $this->ownSkills($request)->findOrFail($id);
        $data = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:100'],
            'level' => ['sometimes', 'nullable', 'string', 'max:50'],
        ]);
        $skill->update($data);

        return response()->json($skill->refresh());
    }

    public function destroy(Request $request, string $id): JsonResponse
    {
        $this->ownSkills($request)->findOrFail($id)->delete();

        return response()->json(null, 204);
    }

    private function ownSkills(Request $request): HasMany
    {
        return $request->user('api')->profile()->firstOrFail()->skills();
    }
}
