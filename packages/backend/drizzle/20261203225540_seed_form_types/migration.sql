-- Custom SQL migration file, put your code below! ---- Custom SQL migration file, put your code below! --

INSERT INTO `medicine-forms` (`name`, `unit_type`)
    VALUES  ('tabletka', 'item'),
            ('tabletka musująca', 'item'),
            ('czopek', 'item'),
            ('syrop', 'ml'),
            ('krople do nosa', 'ml'),
            ('krople do oczu', 'ml'),
            ('krople doustne', 'ml'),
            ('maść', '%'),
            ('saszetka', 'item'),
            ('ampułka', 'item'),
            ('spray do gardła', '%'),
            ('inhalator', '%');
