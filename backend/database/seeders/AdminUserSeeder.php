<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        $email = 'admin@example.com';
        $password = Str::random(20);

        // Check if admin account already exists
        $admin = User::where('email', $email)->first();

        if ($admin) {
            $this->command->warn('Admin account already exists!');
            $this->command->info("Email: {$email}");
            $this->command->warn(
                'Password was not changed. Use your existing password.'
            );

            return;
        }

        // Create admin account
        $admin = new User();

        $admin->forceFill([
            'name' => 'System Administrator',
            'email' => $email,
            'password' => $password,
            'role' => 'admin',
            'email_verified_at' => now(),
        ]);

        $admin->save();

        // Display credentials in terminal
        $this->command->newLine();
        $this->command->info('========================================');
        $this->command->info('       ADMIN ACCOUNT CREATED');
        $this->command->info('========================================');

        $this->command->info("Name:     {$admin->name}");
        $this->command->info("Email:    {$email}");
        $this->command->info("Password: {$password}");

        $this->command->newLine();

        $this->command->warn(
            'IMPORTANT: Log in using these credentials.'
        );

        $this->command->warn(
            'Change your password immediately after logging in.'
        );

        $this->command->info('========================================');
        $this->command->newLine();
    }
}
