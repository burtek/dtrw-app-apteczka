UPDATE `medicine-stock`
SET `full_amount` = 100,
    `current_amount` = CAST(ROUND((CAST(`current_amount` AS REAL) / `full_amount`) * 100.0) AS INTEGER)
WHERE `medicine_variant_id` IN (
    SELECT mv.`id`
    FROM `medicine-variants` mv
    JOIN `medicine-forms` mf ON mf.`id` = mv.`form_id`
    WHERE mf.`name` = 'spray do nosa'
);