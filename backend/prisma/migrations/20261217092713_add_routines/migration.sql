-- CreateTable
CREATE TABLE `routines` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `user_id` INTEGER NOT NULL,
    `name` VARCHAR(100) NOT NULL,
    `description` VARCHAR(1000) NOT NULL DEFAULT '',
    `color` VARCHAR(20) NOT NULL DEFAULT 'sky',
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `routines_user_id_idx`(`user_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `routine_items` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `routine_id` INTEGER NOT NULL,
    `title` VARCHAR(150) NOT NULL,
    `type` VARCHAR(20) NOT NULL DEFAULT 'HABIT',
    `start_time` VARCHAR(5) NULL,
    `end_time` VARCHAR(5) NULL,
    `frequency` VARCHAR(20) NOT NULL DEFAULT 'WEEKLY',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `routine_item_days` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `routine_item_id` INTEGER NOT NULL,
    `day_of_week` INTEGER NOT NULL,

    UNIQUE INDEX `routine_item_days_routine_item_id_day_of_week_key`(`routine_item_id`, `day_of_week`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `routine_logs` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `routine_item_id` INTEGER NOT NULL,
    `date` DATE NOT NULL,
    `completed` BOOLEAN NOT NULL DEFAULT true,
    `completed_at` DATETIME(3) NULL,

    UNIQUE INDEX `routine_logs_routine_item_id_date_key`(`routine_item_id`, `date`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `routines` ADD CONSTRAINT `routines_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `routine_items` ADD CONSTRAINT `routine_items_routine_id_fkey` FOREIGN KEY (`routine_id`) REFERENCES `routines`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `routine_item_days` ADD CONSTRAINT `routine_item_days_routine_item_id_fkey` FOREIGN KEY (`routine_item_id`) REFERENCES `routine_items`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `routine_logs` ADD CONSTRAINT `routine_logs_routine_item_id_fkey` FOREIGN KEY (`routine_item_id`) REFERENCES `routine_items`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
