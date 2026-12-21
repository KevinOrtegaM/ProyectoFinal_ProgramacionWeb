<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ExperienceController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        return response()->json($this->ownExperiences($request)->orderBy('id')->get());
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'position' => ['required', 'string', 'max:150'],
            'company' => ['required', 'string', 'max:150'],
            'description' => ['nullable', 'string'],
            'start_date' => ['nullable', 'date'],
            'end_date' => ['nullable', 'date'],
        ]);

        return response()->json($this->ownExperiences($request)->create($data), 201);
    }

    public function show(Request $request, string $id): JsonResponse
    {
        return response()->json($this->ownExperiences($request)->findOrFail($id));
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $experience = $this->ownExperiences($request)->findOrFail($id);
        $data = $request->validate([
            'position' => ['sometimes', 'required', 'string', 'max:150'],
            'company' => ['sometimes', 'required', 'string', 'max:150'],
            'description' => ['sometimes', 'nullable', 'string'],
            'start_date' => ['sometimes', 'nullable', 'date'],
            'end_date' => ['sometimes', 'nullable', 'date'],
        ]);
        $experience->update($data);

        return response()->json($experience->refresh());
    }

    public function destroy(Request $request, string $id): JsonResponse
    {
        $this->ownExperiences($request)->findOrFail($id)->delete();

        return response()->json(null, 204);
    }

    private function ownExperiences(Request $request): HasMany
    {
        return $request->user('api')->profile()->firstOrFail()->experiences();
    }
}
