-- CreateTable
CREATE TABLE `objectives` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `user_id` INTEGER NOT NULL,
    `title` VARCHAR(150) NOT NULL,
    `description` VARCHAR(2000) NOT NULL DEFAULT '',
    `horizon` ENUM('SHORT_TERM', 'MEDIUM_TERM', 'LONG_TERM') NOT NULL,
    `progress_type` ENUM('NUMERIC', 'MILESTONES') NOT NULL,
    `current_value` DOUBLE NOT NULL DEFAULT 0,
    `target_value` DOUBLE NULL,
    `deadline` DATE NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `objectives_user_id_idx`(`user_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `objective_milestones` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `objective_id` INTEGER NOT NULL,
    `title` VARCHAR(150) NOT NULL,
    `deadline` DATE NULL,
    `completed` BOOLEAN NOT NULL DEFAULT false,
    `completed_at` DATETIME(3) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `objective_updates` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `objective_id` INTEGER NOT NULL,
    `value` DOUBLE NOT NULL,
    `note` VARCHAR(500) NOT NULL DEFAULT '',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `_ObjectiveToProject` (
    `A` INTEGER NOT NULL,
    `B` INTEGER NOT NULL,

    UNIQUE INDEX `_ObjectiveToProject_AB_unique`(`A`, `B`),
    INDEX `_ObjectiveToProject_B_index`(`B`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `_ObjectiveToTask` (
    `A` INTEGER NOT NULL,
    `B` INTEGER NOT NULL,

    UNIQUE INDEX `_ObjectiveToTask_AB_unique`(`A`, `B`),
    INDEX `_ObjectiveToTask_B_index`(`B`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `objectives` ADD CONSTRAINT `objectives_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `objective_milestones` ADD CONSTRAINT `objective_milestones_objective_id_fkey` FOREIGN KEY (`objective_id`) REFERENCES `objectives`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `objective_updates` ADD CONSTRAINT `objective_updates_objective_id_fkey` FOREIGN KEY (`objective_id`) REFERENCES `objectives`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `_ObjectiveToProject` ADD CONSTRAINT `_ObjectiveToProject_A_fkey` FOREIGN KEY (`A`) REFERENCES `objectives`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `_ObjectiveToProject` ADD CONSTRAINT `_ObjectiveToProject_B_fkey` FOREIGN KEY (`B`) REFERENCES `projects`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `_ObjectiveToTask` ADD CONSTRAINT `_ObjectiveToTask_A_fkey` FOREIGN KEY (`A`) REFERENCES `objectives`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `_ObjectiveToTask` ADD CONSTRAINT `_ObjectiveToTask_B_fkey` FOREIGN KEY (`B`) REFERENCES `tasks`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
