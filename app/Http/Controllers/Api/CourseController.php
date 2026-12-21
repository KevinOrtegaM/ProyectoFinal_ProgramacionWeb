<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CourseController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        return response()->json($this->ownCourses($request)->orderBy('id')->get());
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'institution' => ['nullable', 'string', 'max:150'],
            'completion_year' => ['nullable', 'integer', 'min:1900', 'max:2100'],
        ]);

        return response()->json($this->ownCourses($request)->create($data), 201);
    }

    public function show(Request $request, string $id): JsonResponse
    {
        return response()->json($this->ownCourses($request)->findOrFail($id));
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $course = $this->ownCourses($request)->findOrFail($id);
        $data = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:150'],
            'institution' => ['sometimes', 'nullable', 'string', 'max:150'],
            'completion_year' => ['sometimes', 'nullable', 'integer', 'min:1900', 'max:2100'],
        ]);
        $course->update($data);

        return response()->json($course->refresh());
    }

    public function destroy(Request $request, string $id): JsonResponse
    {
        $this->ownCourses($request)->findOrFail($id)->delete();

        return response()->json(null, 204);
    }

    private function ownCourses(Request $request): HasMany
    {
        return $request->user('api')->profile()->firstOrFail()->courses();
    }
}
