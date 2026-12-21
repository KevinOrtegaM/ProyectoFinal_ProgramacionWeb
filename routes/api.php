<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CourseController;
use App\Http\Controllers\Api\ExperienceController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\ProjectController;
use App\Http\Controllers\Api\SkillController;
use Illuminate\Support\Facades\Route;

Route::post('/login', [AuthController::class, 'login']);
Route::get('/perfiles', [ProfileController::class, 'index']);
Route::get('/perfiles/{id}', [ProfileController::class, 'show']);

// Todas las rutas de este grupo requieren un token JWT.
Route::middleware('auth:api')->group(function (): void {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::put('/perfiles/{id}', [ProfileController::class, 'update']);
    Route::post('/perfiles/{id}/foto', [ProfileController::class, 'uploadPhoto']);

    Route::apiResource('cursos', CourseController::class);
    Route::apiResource('habilidades', SkillController::class);
    Route::apiResource('experiencias', ExperienceController::class);
    Route::apiResource('proyectos', ProjectController::class);
});
