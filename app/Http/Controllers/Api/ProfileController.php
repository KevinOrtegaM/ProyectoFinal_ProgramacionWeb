<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Profile;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ProfileController extends Controller
{
    /** @var array<int, string> */
    private array $publicRelations = [
        'user:id,name',
        'courses',
        'skills',
        'experiences',
        'projects',
    ];

    public function index(): JsonResponse
    {
        return response()->json(Profile::with($this->publicRelations)->orderBy('id')->get());
    }

    public function show(string $id): JsonResponse
    {
        $profile = Profile::with($this->publicRelations)->findOrFail($id);

        return response()->json($profile);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $profile = $this->ownedProfile($request, $id);

        $data = $request->validate([
            'professional_title' => ['sometimes', 'nullable', 'string', 'max:150'],
            'presentation' => ['sometimes', 'nullable', 'string'],
            'education' => ['sometimes', 'nullable', 'string'],
            'photo_path' => ['sometimes', 'nullable', 'string', 'max:255'],
        ]);

        $profile->update($data);
        $profile->load($this->publicRelations);

        return response()->json($profile);
    }

    public function uploadPhoto(Request $request, string $id): JsonResponse
    {
        $profile = $this->ownedProfile($request, $id);

        $data = $request->validate([
            'photo' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ]);

        $path = $data['photo']->store('profiles', 'public');
        $profile->update(['photo_path' => Storage::disk('public')->url($path)]);

        return response()->json($profile->load($this->publicRelations));
    }

    private function ownedProfile(Request $request, string $id): Profile
    {
        $profile = Profile::query()->findOrFail($id);

        if ($profile->user_id !== $request->user('api')->getKey()) {
            abort(403, 'Solo puedes editar tu propio perfil.');
        }

        return $profile;
    }
}
