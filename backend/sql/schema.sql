-- Smart Bank schema for `smart-bank` database

CREATE TABLE `users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `full_name` VARCHAR(191) NOT NULL,
  `email` VARCHAR(191) NOT NULL UNIQUE,
  `password` VARCHAR(191) NOT NULL,
  `phone` VARCHAR(30) DEFAULT NULL,
  `cnic` VARCHAR(30) DEFAULT NULL,
  `role` ENUM('user','admin') DEFAULT 'user',
  `account_type` VARCHAR(50) DEFAULT 'Standard',
  `balance` DECIMAL(15,2) DEFAULT 0,
  `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  CHECK (`balance` >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `transactions` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `date` DATE NOT NULL,
  `description` VARCHAR(255) DEFAULT NULL,
  `type` ENUM('Deposit','Withdrawal','Transfer','Payment') NOT NULL,
  `amount` DECIMAL(15,2) NOT NULL,
  `status` ENUM('Completed','Pending','Failed') DEFAULT 'Completed',
  `meta` JSON DEFAULT NULL,
  `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  `account` VARCHAR(100) DEFAULT 'Main Wallet',
  PRIMARY KEY (`id`),
  KEY (`user_id`),
  CONSTRAINT `transactions_user_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  CHECK (`amount` <> 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `loans` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `amount` DECIMAL(15,2) NOT NULL,
  `term_months` INT NOT NULL,
  `interest_rate` DECIMAL(5,2) NOT NULL,
  `status` ENUM('Pending','Approved','Rejected') DEFAULT 'Pending',
  `loan_type` VARCHAR(255),
  `purpose` VARCHAR(255),
  `rate` VARCHAR(255),
  `applied_date` DATE,
  `user_name` VARCHAR(255),
  `user_email` VARCHAR(255),
  `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  CONSTRAINT `loans_user_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  CHECK (`amount` > 0),
  CHECK (`term_months` > 0),
  CHECK (`interest_rate` >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `cards` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `name` VARCHAR(100) NOT NULL,
  `limit` DECIMAL(15,2) NOT NULL,
  `balance` DECIMAL(15,2) NOT NULL DEFAULT 0,
  `status` ENUM('Active','Blocked') DEFAULT 'Active',
  `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  CONSTRAINT `cards_user_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  CHECK (`limit` >= 0),
  CHECK (`balance` >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `notifications` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED DEFAULT NULL,
  `title` VARCHAR(191) NOT NULL,
  `body` TEXT,
  `type` ENUM('info','success','warning') DEFAULT 'info',
  `read` TINYINT(1) DEFAULT 0,
  `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY (`user_id`),
  CONSTRAINT `notifications_user_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL,
  CHECK (`title` <> '')
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `transaction_audit` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `transaction_id` BIGINT UNSIGNED NOT NULL,
  `user_id` INT UNSIGNED NOT NULL,
  `amount` DECIMAL(15,2) NOT NULL,
  `action` VARCHAR(50) NOT NULL,
  `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY (`transaction_id`),
  KEY (`user_id`),
  CONSTRAINT `transaction_audit_transaction_fk` FOREIGN KEY (`transaction_id`) REFERENCES `transactions`(`id`) ON DELETE CASCADE,
  CONSTRAINT `transaction_audit_user_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Views and virtual tables using JOIN, GROUP BY, and subqueries
CREATE VIEW `user_monthly_transaction_totals` AS
SELECT
  `user_id`,
  YEAR(`date`) AS `year`,
  MONTH(`date`) AS `month`,
  SUM(`amount`) AS `net_amount`,
  SUM(CASE WHEN `amount` > 0 THEN `amount` ELSE 0 END) AS `total_credits`,
  SUM(CASE WHEN `amount` < 0 THEN -`amount` ELSE 0 END) AS `total_debits`
FROM `transactions`
GROUP BY `user_id`, YEAR(`date`), MONTH(`date`);

CREATE VIEW `users_with_pending_loans` AS
SELECT
  u.`id`,
  u.`full_name`,
  u.`email`,
  (SELECT COUNT(*) FROM `loans` l WHERE l.`user_id` = u.`id` AND l.`status` = 'Pending') AS `pending_loan_count`
FROM `users` u
WHERE EXISTS (SELECT 1 FROM `loans` l WHERE l.`user_id` = u.`id` AND l.`status` = 'Pending');

CREATE VIEW `full_user_card_view` AS
SELECT
  u.`id` AS `user_id`,
  u.`full_name`,
  c.`id` AS `card_id`,
  c.`name` AS `card_name`,
  c.`status` AS `card_status`
FROM `users` u
LEFT JOIN `cards` c ON c.`user_id` = u.`id`
UNION
SELECT
  u.`id` AS `user_id`,
  u.`full_name`,
  c.`id` AS `card_id`,
  c.`name` AS `card_name`,
  c.`status` AS `card_status`
FROM `users` u
RIGHT JOIN `cards` c ON c.`user_id` = u.`id`;

-- Stored procedure and transaction logic
DELIMITER $$
CREATE PROCEDURE `sp_process_transaction`(
  IN _user_id INT UNSIGNED,
  IN _amount DECIMAL(15,2),
  IN _type VARCHAR(20),
  IN _description VARCHAR(255),
  IN _account VARCHAR(100),
  IN _meta JSON
)
BEGIN
  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    RESIGNAL;
  END;

  START TRANSACTION;
  INSERT INTO `transactions` (`user_id`, `date`, `description`, `type`, `amount`, `status`, `meta`, `created_at`, `account`)
  VALUES (_user_id, CURDATE(), _description, _type, _amount, 'Completed', _meta, CURRENT_TIMESTAMP, _account);

  SAVEPOINT before_user_balance_update;

  UPDATE `users`
  SET `balance` = `balance` + _amount
  WHERE `id` = _user_id;

  COMMIT;
END$$

CREATE PROCEDURE `sp_approve_loan`(
  IN _loan_id BIGINT UNSIGNED
)
BEGIN
  DECLARE _user_id INT UNSIGNED;
  DECLARE _amount DECIMAL(15,2);

  SELECT `user_id`, `amount` INTO _user_id, _amount
  FROM `loans`
  WHERE `id` = _loan_id;

  START TRANSACTION;

  UPDATE `loans`
  SET `status` = 'Approved'
  WHERE `id` = _loan_id;

  INSERT INTO `notifications` (`user_id`, `title`, `body`, `type`, `created_at`)
  VALUES (_user_id, 'Loan approved', CONCAT('Your loan #', _loan_id, ' has been approved for PKR ', FORMAT(_amount,2)), 'success', CURRENT_TIMESTAMP);

  COMMIT;
END$$
DELIMITER ;

-- Triggers for automatic business rules
DELIMITER $$
CREATE TRIGGER `transactions_after_insert`
AFTER INSERT ON `transactions`
FOR EACH ROW
BEGIN
  INSERT INTO `transaction_audit` (`transaction_id`, `user_id`, `amount`, `action`, `created_at`)
  VALUES (NEW.`id`, NEW.`user_id`, NEW.`amount`, 'Transaction recorded', CURRENT_TIMESTAMP);
END$$

CREATE TRIGGER `loans_after_update`
AFTER UPDATE ON `loans`
FOR EACH ROW
BEGIN
  IF NEW.`status` = 'Approved' AND OLD.`status` <> 'Approved' THEN
    INSERT INTO `notifications` (`user_id`, `title`, `body`, `type`, `created_at`)
    VALUES (NEW.`user_id`, 'Loan approved', CONCAT('Your loan #', NEW.`id`, ' is now approved.'), 'success', CURRENT_TIMESTAMP);
  END IF;
END$$
DELIMITER ;

-- Sample query examples using WHERE, ORDER BY, GROUP BY, JOINs, and subqueries
-- SELECT u.full_name, SUM(t.amount) AS total_transactions
-- FROM users u
-- INNER JOIN transactions t ON u.id = t.user_id
-- WHERE t.type = 'Deposit'
-- GROUP BY u.id
-- ORDER BY total_transactions DESC;
--
-- SELECT u.full_name, n.title, n.created_at
-- FROM users u
-- LEFT JOIN notifications n ON n.user_id = u.id
-- WHERE n.read = 0
-- ORDER BY n.created_at DESC;
--
-- SELECT * FROM users u
-- WHERE u.id IN (SELECT l.user_id FROM loans l WHERE l.status = 'Pending');

-- sample admin user
INSERT INTO `users` (`full_name`, `email`, `password`, `phone`, `role`, `account_type`, `balance`) VALUES
('Admin User','admin@smartbank.com','$2y$10$EXAMPLEHASHFORPASSWORD1234567890', '+92 300 0000000', 'admin', 'Admin', 0.00);
