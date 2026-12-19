<?php

namespace App\Http\Controllers;

use App\Models\Task;
use Illuminate\Http\Request;

class TaskController extends Controller
{
    // GET /api/tasks : sirf logged-in user ke tasks
    public function index()
    {
        return auth('api')->user()->tasks()->latest()->get();
    }

    // POST /api/tasks
    public function store(Request $request)
    {
        $data = $request->validate([
            'title'       => 'required|string|max:255',
            'description' => 'nullable|string',
            'status'      => 'in:pending,in_progress,done',
            'due_date'    => 'nullable|date',
        ]);

        $task = auth('api')->user()->tasks()->create($data);

        return response()->json($task, 201);
    }

    // GET /api/tasks/{task}
    public function show(Task $task)
    {
        $this->authorizeOwner($task);
        return $task;
    }

    // PUT /api/tasks/{task}
    public function update(Request $request, Task $task)
    {
        $this->authorizeOwner($task);

        $data = $request->validate([
            'title'       => 'sometimes|required|string|max:255',
            'description' => 'nullable|string',
            'status'      => 'in:pending,in_progress,done',
            'due_date'    => 'nullable|date',
        ]);

        $task->update($data);

        return $task;
    }

    // DELETE /api/tasks/{task}
    public function destroy(Task $task)
    {
        $this->authorizeOwner($task);
        $task->delete();

        return response()->json(['message' => 'Task deleted']);
    }

    // Doosre user ka task na chhu sake
    private function authorizeOwner(Task $task)
    {
        abort_if($task->user_id !== auth('api')->id(), 403, 'Forbidden');
    }
}