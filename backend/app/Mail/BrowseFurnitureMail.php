<?php

namespace App\Mail;

use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class BrowseFurnitureMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public function __construct(
        public User $user,
        public int $productCount,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'اكتشف إعلانات جديدة على Marktplace! 🛒',
        );
    }

    public function content(): Content
    {
        return new Content(
            markdown: 'emails.browse-furniture',
            with: [
                'user'         => $this->user,
                'productCount' => $this->productCount,
            ],
        );
    }

    public function attachments(): array
    {
        return [];
    }
}
