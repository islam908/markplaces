<?php

namespace App\Mail;

use App\Models\Product;
use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class NewProductMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public function __construct(
        public Product $product,
        public User $subscriber,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'إعلان جديد على Marktplace: ' . $this->product->title,
        );
    }

    public function content(): Content
    {
        return new Content(
            markdown: 'emails.new-product',
            with: [
                'product'    => $this->product,
                'subscriber' => $this->subscriber,
            ],
        );
    }

    public function attachments(): array
    {
        return [];
    }
}
