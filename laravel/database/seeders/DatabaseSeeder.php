<?php

namespace Database\Seeders;

use App\Models\Post;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database with demo users and sample posts.
     */
    public function run(): void
    {
        $demoUser = User::firstOrCreate(
            ['email' => 'demo@garudacyber.co.id'],
            [
                'name' => 'Demo Developer',
                'password' => 'password123',
            ]
        );

        $secondaryUser = User::firstOrCreate(
            ['email' => 'budi@garudacyber.co.id'],
            [
                'name' => 'Budi Santoso',
                'password' => 'password123',
            ]
        );

        if (Post::count() === 0) {
            $sampleTopics = [
                [
                    'user' => $demoUser,
                    'title' => 'Kebangkitan Nasional dan Budi Utomo (1908)',
                    'body' => "Berdirinya organisasi Budi Utomo oleh dr. Sutomo dan para pelajar STOVIA menandai pergeseran perjuangan kemerdekaan dari perlawanan fisik kedaerahan menjadi pergerakan modern berbasis pendidikan dan organisasi.",
                ],
                [
                    'user' => $secondaryUser,
                    'title' => 'Perang Aceh dan Taktik Gerilya (1873–1904)',
                    'body' => "Kesultanan Aceh bertahan melawan invasi Belanda selama puluhan tahun melalui perang gerilya yang dipimpin tokoh-tokoh seperti Teuku Umar, Cut Nyak Dien, dan Panglima Polim.",
                ],
                [
                    'user' => $demoUser,
                    'title' => 'Pertempuran Surabaya (10 November 1945)',
                    'body' => "Arek-arek Suroboyo yang dikobarkan semangatnya oleh pidato Bung Tomo bertempur hebat melawan pasukan Sekutu (Inggris) demi mempertahankan kemerdekaan yang baru diraih.",
                ],
                [
                    'user' => $secondaryUser,
                    'title' => 'Perang Padri di Sumatra Barat (1821–1837)',
                    'body' => "Berawal dari konflik internal antara kaum ulama (Padri) dan kaum adat, perang ini berubah menjadi perlawanan bersatu rakyat Minangkabau melawan intervensi Belanda yang dipimpin Tuanku Imam Bonjol.",
                ],
                [
                    'user' => $demoUser,
                    'title' => 'Sumpah Pemuda (28 Oktober 1928)',
                    'body' => "Para pemuda dari berbagai daerah di Nusantara berkumpul dalam Kongres Pemuda II di Batavia dan mengikrarkan satu tanah air, satu bangsa, dan satu bahasa persatuan: Indonesia.",
                ],
            ];

            foreach ($sampleTopics as $index => $topic) {
                Post::create([
                    'user_id' => $topic['user']->id,
                    'title' => $topic['title'],
                    'body' => $topic['body'],
                    'created_at' => now()->subHours(15 - $index),
                    'updated_at' => now()->subHours(15 - $index),
                ]);
            }

            // Generate additional posts so multi-page pagination is immediately testable
            Post::factory()->count(5)->create(['user_id' => $demoUser->id]);
            Post::factory()->count(3)->create(['user_id' => $secondaryUser->id]);
        }
    }
}
