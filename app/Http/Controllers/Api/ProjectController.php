<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Profile;
use App\Models\Project;
use Illuminate\Http\Request;

class ProjectController extends Controller
{
    public function index()
    {
        return response()->json(Project::all());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'profile_id' => 'required|integer|exists:profiles,id',
            'name' => 'required|string|max:150',
            'description' => 'nullable|string',
            'project_url' => 'nullable|url|max:255',
            'repository_url' => 'nullable|url|max:255',
        ]);

        $profile = Profile::findOrFail($data['profile_id']);
        unset($data['profile_id']);
        $project = $profile->projects()->create($data);

        return response()->json($project, 201);
    }

    public function show(string $id)
    {
        return response()->json(Project::findOrFail($id));
    }

    public function update(Request $request, string $id)
    {
        $project = Project::findOrFail($id);
        $data = $request->validate([
            'name' => 'sometimes|required|string|max:150',
            'description' => 'nullable|string',
            'project_url' => 'nullable|url|max:255',
            'repository_url' => 'nullable|url|max:255',
        ]);
        $project->update($data);

        return response()->json($project);
    }

    public function destroy(string $id)
    {
        Project::findOrFail($id)->delete();

        return response()->noContent();
    }
}
