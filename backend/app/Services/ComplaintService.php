<?php

namespace App\Services;

use App\Models\Complaint;
use App\Models\User;
use Illuminate\Pagination\LengthAwarePaginator;

class ComplaintService
{
    public function __construct(
        private NotificationService $notificationService,
    ) {}

    /**
     * List complaints.
     */
    public function list(array $filters = [], int $perPage = 15): LengthAwarePaginator
    {
        $query = Complaint::with(['user:id,name,username', 'product:id,title']);

        if (!empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        if (!empty($filters['issue_type'])) {
            $query->where('issue_type', $filters['issue_type']);
        }

        if (!empty($filters['user_id'])) {
            $query->where('user_id', $filters['user_id']);
        }

        return $query->orderByDesc('created_at')->paginate($perPage);
    }

    /**
     * Create a complaint.
     */
    public function create(array $data): Complaint
    {
        $complaint = Complaint::create($data);

        // Notify all admins about the new complaint
        try {
            $admins = User::role('admin')->get();
            $user = User::find($data['user_id']);
            $userName = $user ? $user->name : 'مستخدم';
            foreach ($admins as $admin) {
                $this->notificationService->sendToUser(
                    $admin->id,
                    'شكوى جديدة 📩',
                    "أرسل {$userName} شكوى جديدة: {$complaint->subject}",
                    $data['user_id'],
                    'new_complaint',
                    $complaint->id
                );
            }
        } catch (\Throwable $e) {
            \Log::warning('Failed to notify admins about new complaint: ' . $e->getMessage());
        }

        return $complaint;
    }

    /**
     * Reply to a complaint (Admin).
     */
    public function reply(Complaint $complaint, int $adminId, string $reply): Complaint
    {
        $complaint->update([
            'admin_reply' => $reply,
            'status' => 'resolved',
            'replied_by' => $adminId,
            'replied_at' => now(),
        ]);

        // Notify the user about the admin reply
        try {
            $this->notificationService->sendToUser(
                $complaint->user_id,
                'رد على شكواك ✅',
                "تم الرد على شكواك \"{$complaint->subject}\". اذهب إلى صفحة الدعم لقراءة الرد.",
                $adminId,
                'complaint_reply',
                $complaint->id
            );
        } catch (\Throwable $e) {
            \Log::warning('Failed to notify user about complaint reply: ' . $e->getMessage());
        }

        return $complaint->fresh()->load(['user', 'product']);
    }

    /**
     * Get stats.
     */
    public function getStats(): array
    {
        return [
            'total' => Complaint::count(),
            'pending' => Complaint::pending()->count(),
            'resolved' => Complaint::resolved()->count(),
            'by_type' => [
                'fraud' => Complaint::where('issue_type', 'fraud')->count(),
                'technical' => Complaint::where('issue_type', 'technical')->count(),
                'suggestion' => Complaint::where('issue_type', 'suggestion')->count(),
                'other' => Complaint::where('issue_type', 'other')->count(),
            ],
        ];
    }
}
