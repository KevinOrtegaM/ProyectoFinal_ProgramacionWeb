<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProjectController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        return response()->json($this->ownProjects($request)->orderBy('id')->get());
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'description' => ['nullable', 'string'],
            'project_url' => ['nullable', 'url', 'max:255'],
            'repository_url' => ['nullable', 'url', 'max:255'],
        ]);

        return response()->json($this->ownProjects($request)->create($data), 201);
    }

    public function show(Request $request, string $id): JsonResponse
    {
        return response()->json($this->ownProjects($request)->findOrFail($id));
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $project = $this->ownProjects($request)->findOrFail($id);
        $data = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:150'],
            'description' => ['sometimes', 'nullable', 'string'],
            'project_url' => ['sometimes', 'nullable', 'url', 'max:255'],
            'repository_url' => ['sometimes', 'nullable', 'url', 'max:255'],
        ]);
        $project->update($data);

        return response()->json($project->refresh());
    }

    public function destroy(Request $request, string $id): JsonResponse
    {
        $this->ownProjects($request)->findOrFail($id)->delete();

        return response()->json(null, 204);
    }

    private function ownProjects(Request $request): HasMany
    {
        return $request->user('api')->profile()->firstOrFail()->projects();
    }
}
