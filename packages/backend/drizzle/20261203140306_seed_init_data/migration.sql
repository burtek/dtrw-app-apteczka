INSERT INTO `medicines` (`name`, `description`, `is_otc`) VALUES ('Ibuprofen', 'Ibuprofen', 0);
INSERT INTO `medicines` (`name`, `description`, `is_otc`) VALUES ('Pecto Drill', 'Pecto Drill', 1);
INSERT INTO `medicines` (`name`, `description`, `is_otc`) VALUES ('Augmentin', 'Augmentin', 1);

INSERT INTO `medicine-stock` (`medicine_id`, `medicine_form_id`, `full_amount`, `current_amount`, `expiration_date`, `last_check`)
    VALUES (1, 1, 20, 15, '2027-01-01T00:00:00+0100', '2026-12-03T15:12:00+0100');
INSERT INTO `medicine-stock` (`medicine_id`, `medicine_form_id`, `full_amount`, `current_amount`, `expiration_date`, `last_check`)
    VALUES (1, 1, 20, 20, '2027-02-01T00:00:00+0100', '2026-12-03T15:12:00+0100');
INSERT INTO `medicine-stock` (`medicine_id`, `medicine_form_id`, `full_amount`, `current_amount`, `expiration_date`, `last_check`)
    VALUES (2, 1, 24, 8, '2027-04-01T00:00:00+0100', '2026-12-03T15:12:00+0100');
INSERT INTO `medicine-stock` (`medicine_id`, `medicine_form_id`, `full_amount`, `current_amount`, `expiration_date`, `last_check`)
    VALUES (2, 4, 120, 80, '2027-04-01T00:00:00+0100', '2026-12-03T15:12:00+0100');
