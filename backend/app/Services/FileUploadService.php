<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Intervention\Image\ImageManager;
use Intervention\Image\Drivers\Gd\Driver;

/**
 * Professional file upload service.
 *
 * Handles image & video uploads with:
 *  - MIME-type verification (real file content, not just extension)
 *  - Image resizing / optimization (WebP conversion)
 *  - Thumbnail generation
 *  - Video duration & size validation
 *  - Secure random filenames (no user-supplied names)
 *  - Old-file cleanup on replacement
 *  - Centralized size / format constants
 */
class FileUploadService
{
    // ── Size limits ─────────────────────────────────────────
    public const AVATAR_MAX_KB     = 10240;      // 10 MB
    public const IMAGE_MAX_KB      = 10240;      // 10 MB
    public const VIDEO_MAX_KB      = 20480;      // 20 MB
    public const VIDEO_MAX_SECONDS = 15;

    // ── Allowed real MIME types ──────────────────────────────
    public const ALLOWED_IMAGE_MIMES = [
        'image/jpeg',
        'image/png',
        'image/webp',
        'image/gif',
        'image/heic',
        'image/heif',
        'image/avif',
    ];

    public const ALLOWED_VIDEO_MIMES = [
        'video/mp4',
        'video/quicktime',   // .mov
        'video/webm',
        'video/x-m4v',
        'video/3gpp',
        'video/mpeg',
    ];

    // ── Image dimensions ────────────────────────────────────
    public const PRODUCT_IMAGE_MAX_W   = 1200;
    public const PRODUCT_IMAGE_MAX_H   = 1200;
    public const PRODUCT_THUMB_W       = 400;
    public const PRODUCT_THUMB_H       = 400;
    public const AVATAR_MAX_W          = 500;
    public const AVATAR_MAX_H          = 500;

    private string $disk = 'public';

    // ─────────────────────────────────────────────────────────
    //  PUBLIC API
    // ─────────────────────────────────────────────────────────

    /**
     * Upload & optimize an avatar image.
     *
     * @return string  Relative path on the storage disk.
     */
    public function uploadAvatar(UploadedFile $file, ?string $oldPath = null): string
    {
        $this->assertRealMime($file, self::ALLOWED_IMAGE_MIMES);

        // Delete previous avatar
        if ($oldPath) {
            $this->deleteFile($oldPath);
        }

        return $this->processAndStoreImage(
            $file,
            'avatars',
            self::AVATAR_MAX_W,
            self::AVATAR_MAX_H,
        );
    }

    /**
     * Upload & optimize a product image, plus generate a thumbnail.
     *
     * @return array{path: string, thumb_path: string}
     */
    public function uploadProductImage(UploadedFile $file, int $productId): array
    {
        $this->assertRealMime($file, self::ALLOWED_IMAGE_MIMES);

        $dir = "products/{$productId}";

        $path = $this->processAndStoreImage(
            $file,
            $dir,
            self::PRODUCT_IMAGE_MAX_W,
            self::PRODUCT_IMAGE_MAX_H,
        );

        $thumbPath = $this->processAndStoreImage(
            $file,
            "{$dir}/thumbs",
            self::PRODUCT_THUMB_W,
            self::PRODUCT_THUMB_H,
        );

        return [
            'path'       => $path,
            'thumb_path' => $thumbPath,
        ];
    }

    /**
     * Upload a product video.
     *
     * @return string  Relative path on the storage disk.
     */
    public function uploadProductVideo(UploadedFile $file, int $productId): string
    {
        $this->assertRealMime($file, self::ALLOWED_VIDEO_MIMES);

        // Validate duration with ffprobe if available
        $this->assertVideoDuration($file, self::VIDEO_MAX_SECONDS);

        $name = $this->randomName($file->getClientOriginalExtension() ?: 'mp4');

        return $file->storeAs("products/{$productId}", $name, $this->disk);
    }

    /**
     * Delete a file from the storage disk.
     */
    public function deleteFile(string $path, ?string $disk = null): void
    {
        Storage::disk($disk ?? $this->disk)->delete($path);
    }

    /**
     * Get public URL of a stored file.
     */
    public function url(string $path): string
    {
        return asset('storage/' . $path);
    }

    /**
     * Human-readable file size helper (e.g. "2.5 MB").
     */
    public static function humanSize(int $bytes): string
    {
        $units = ['B', 'KB', 'MB', 'GB'];
        $i = 0;
        while ($bytes >= 1024 && $i < count($units) - 1) {
            $bytes /= 1024;
            $i++;
        }
        return round($bytes, 1) . ' ' . $units[$i];
    }

    /**
     * Return upload limits for frontend display.
     *
     * @return array<string, mixed>
     */
    public static function limits(): array
    {
        return [
            'avatar' => [
                'maxSizeKb'     => self::AVATAR_MAX_KB,
                'maxSizeHuman'  => self::humanSize(self::AVATAR_MAX_KB * 1024),
                'allowedTypes'  => ['jpeg', 'png', 'webp', 'gif'],
            ],
            'productImage' => [
                'maxSizeKb'     => self::IMAGE_MAX_KB,
                'maxSizeHuman'  => self::humanSize(self::IMAGE_MAX_KB * 1024),
                'maxFiles'      => 10,
                'allowedTypes'  => ['jpeg', 'png', 'webp', 'gif'],
                'maxWidth'      => self::PRODUCT_IMAGE_MAX_W,
                'maxHeight'     => self::PRODUCT_IMAGE_MAX_H,
            ],
            'productVideo' => [
                'maxSizeKb'     => self::VIDEO_MAX_KB,
                'maxSizeHuman'  => self::humanSize(self::VIDEO_MAX_KB * 1024),
                'maxDuration'   => self::VIDEO_MAX_SECONDS,
                'allowedTypes'  => ['mp4', 'mov', 'webm'],
            ],
        ];
    }

    // ─────────────────────────────────────────────────────────
    //  PRIVATE HELPERS
    // ─────────────────────────────────────────────────────────

    /**
     * Verify the real MIME type of the uploaded file (not the extension).
     *
     * @throws \Illuminate\Validation\ValidationException
     */
    private function assertRealMime(UploadedFile $file, array $allowed): void
    {
        $realMime = $file->getMimeType();      // uses finfo — reads file header
        if (!in_array($realMime, $allowed, true)) {
            $allowedStr = implode(', ', $allowed);
            throw \Illuminate\Validation\ValidationException::withMessages([
                'file' => ["نوع الملف ({$realMime}) غير مدعوم. الأنواع المسموحة: {$allowedStr}"],
            ]);
        }
    }

    /**
     * Validate video duration doesn't exceed limit.
     */
    private function assertVideoDuration(UploadedFile $file, int $maxSeconds): void
    {
        // Use getID3 or ffprobe if available
        $path = $file->getRealPath();

        // Try ffprobe first
        $ffprobe = $this->findFfprobe();
        if ($ffprobe) {
            $cmd = escapeshellcmd($ffprobe)
                . ' -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 '
                . escapeshellarg($path);
            $output = @shell_exec($cmd);
            if ($output !== null) {
                $duration = (float) trim($output);
                if ($duration > $maxSeconds) {
                    throw \Illuminate\Validation\ValidationException::withMessages([
                        'video' => ["مدة الفيديو (" . round($duration) . " ثانية) تتجاوز الحد الأقصى ({$maxSeconds} ثانية)"],
                    ]);
                }
                return;
            }
        }

        // Fallback: try getID3 library
        if (class_exists(\getID3::class)) {
            $getID3 = new \getID3();
            $info = $getID3->analyze($path);
            $duration = $info['playtime_seconds'] ?? 0;
            if ($duration > $maxSeconds) {
                throw \Illuminate\Validation\ValidationException::withMessages([
                    'video' => ["مدة الفيديو (" . round($duration) . " ثانية) تتجاوز الحد الأقصى ({$maxSeconds} ثانية)"],
                ]);
            }
            return;
        }

        // If neither tool is available, skip duration check
        // (file will still be validated by size limit)
    }

    /**
     * Try to find ffprobe executable.
     */
    private function findFfprobe(): ?string
    {
        $paths = [
            'ffprobe',
            '/usr/bin/ffprobe',
            '/usr/local/bin/ffprobe',
            'C:\\laragon\\bin\\ffmpeg\\ffprobe.exe',
        ];

        foreach ($paths as $p) {
            if (@is_executable($p) || (PHP_OS_FAMILY === 'Windows' && @file_exists($p))) {
                return $p;
            }
        }

        // Try `where` / `which`
        $cmd = PHP_OS_FAMILY === 'Windows' ? 'where ffprobe 2>nul' : 'which ffprobe 2>/dev/null';
        $result = @trim((string) shell_exec($cmd));
        return $result && file_exists(explode("\n", $result)[0]) ? explode("\n", $result)[0] : null;
    }

    /**
     * Process an image: resize, convert to WebP, store.
     *
     * @return string  Relative path on the storage disk.
     */
    private function processAndStoreImage(
        UploadedFile $file,
        string $directory,
        int $maxWidth,
        int $maxHeight,
    ): string {
        $name = $this->randomName('webp');

        try {
            $manager = new ImageManager(new Driver());
            $image = $manager->read($file->getRealPath());

            // Scale down (never scale up)
            $image->scaleDown($maxWidth, $maxHeight);

            // Encode as WebP (quality 85 — good balance of size/quality)
            $encoded = $image->toWebp(85);

            Storage::disk($this->disk)->put("{$directory}/{$name}", (string) $encoded);
        } catch (\Throwable $e) {
            // Fallback: store original file without optimization
            \Illuminate\Support\Facades\Log::warning('Image optimization failed, storing original', [
                'error' => $e->getMessage(),
            ]);
            $name = $this->randomName($file->getClientOriginalExtension() ?: 'jpg');
            return $file->storeAs($directory, $name, $this->disk);
        }

        return "{$directory}/{$name}";
    }

    /**
     * Generate a secure random filename.
     */
    private function randomName(string $ext): string
    {
        return Str::ulid() . '.' . strtolower($ext);
    }
}
