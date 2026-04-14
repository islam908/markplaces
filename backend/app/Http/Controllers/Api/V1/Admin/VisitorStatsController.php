<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\SiteVisit;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class VisitorStatsController extends Controller
{
    /**
     * GET /api/v1/admin/visitor-stats
     *
     * Returns visitor statistics with daily breakdown.
     * Query params: ?days=30 (default 30, max 365)
     */
    public function index(Request $request): JsonResponse
    {
        $days = min((int) $request->input('days', 30), 365);
        $startDate = now()->subDays($days - 1)->startOfDay();

        // ── Summary counts ─────────────────────────────────
        $totalVisitors = SiteVisit::where('visit_date', '>=', $startDate->toDateString())->count();
        $todayVisitors = SiteVisit::where('visit_date', now()->toDateString())->count();
        $yesterdayVisitors = SiteVisit::where('visit_date', now()->subDay()->toDateString())->count();

        $authenticatedVisitors = SiteVisit::where('visit_date', '>=', $startDate->toDateString())
            ->whereNotNull('user_id')
            ->count();
        $guestVisitors = $totalVisitors - $authenticatedVisitors;

        // ── Daily breakdown ────────────────────────────────
        $dailyData = SiteVisit::select(
                DB::raw('visit_date'),
                DB::raw('COUNT(*) as total'),
                DB::raw('COUNT(user_id) as authenticated'),
                DB::raw('SUM(CASE WHEN user_id IS NULL THEN 1 ELSE 0 END) as guests')
            )
            ->where('visit_date', '>=', $startDate->toDateString())
            ->groupBy('visit_date')
            ->orderBy('visit_date')
            ->get()
            ->keyBy('visit_date');

        // Fill in missing days with zeros
        $daily = [];
        for ($i = 0; $i < $days; $i++) {
            $date = now()->subDays($days - 1 - $i)->toDateString();
            $row = $dailyData->get($date);
            $daily[] = [
                'date'          => $date,
                'total'         => $row ? (int) $row->total : 0,
                'authenticated' => $row ? (int) $row->authenticated : 0,
                'guests'        => $row ? (int) $row->guests : 0,
            ];
        }

        // ── Average per day ────────────────────────────────
        $average = $days > 0 ? round($totalVisitors / $days, 1) : 0;

        // ── Peak day ───────────────────────────────────────
        $peakDay = collect($daily)->sortByDesc('total')->first();

        return $this->success([
            'summary' => [
                'total'         => $totalVisitors,
                'today'         => $todayVisitors,
                'yesterday'     => $yesterdayVisitors,
                'authenticated' => $authenticatedVisitors,
                'guests'        => $guestVisitors,
                'average'       => $average,
                'peak_day'      => $peakDay ? $peakDay['date'] : null,
                'peak_count'    => $peakDay ? $peakDay['total'] : 0,
            ],
            'daily' => $daily,
            'days'  => $days,
        ], 'إحصائيات الزوار');
    }
}
